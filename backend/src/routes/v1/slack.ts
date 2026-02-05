import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { isSlackEnabled } from '../../config.js';
import { verifySlackSignature, updateSlackMessage } from '../../services/slack.js';
import { processApprovalDecision, getApproval } from '../../services/approval.js';
import { createReceipt } from '../../services/receipt.js';
import { executeConnector, hasConnector } from '../../services/connector.js';

/**
 * Slack Interactive Payload structure
 */
interface SlackInteractivePayload {
  type: string;
  user: {
    id: string;
    username: string;
    name?: string;
  };
  actions: Array<{
    action_id: string;
    value: string;
  }>;
  response_url?: string;
  message?: {
    ts: string;
    text?: string;
  };
  channel?: {
    id: string;
    name: string;
  };
}

/**
 * Verify Slack request signature
 * Slack sends requests with x-slack-signature and x-slack-request-timestamp headers
 */
function verifySlackRequest(
  request: FastifyRequest,
  rawBody: string
): { valid: boolean; error?: string } {
  const signature = request.headers['x-slack-signature'] as string | undefined;
  const timestamp = request.headers['x-slack-request-timestamp'] as string | undefined;

  if (!signature || !timestamp) {
    return { valid: false, error: 'Missing Slack signature headers' };
  }

  // Check timestamp to prevent replay attacks (5 minute window)
  const requestTime = parseInt(timestamp, 10);
  const currentTime = Math.floor(Date.now() / 1000);
  if (Math.abs(currentTime - requestTime) > 300) {
    return { valid: false, error: 'Request timestamp too old' };
  }

  // Verify signature
  if (!verifySlackSignature(signature, timestamp, rawBody)) {
    return { valid: false, error: 'Invalid Slack signature' };
  }

  return { valid: true };
}

export async function slackRoutes(fastify: FastifyInstance) {
  // Check if Slack is enabled
  if (!isSlackEnabled()) {
    fastify.log.warn('Slack is not configured, slack routes will return 503');
  }

  /**
   * POST /v1/slack/interactive
   * Slack interactive message callback for Approve/Deny buttons
   *
   * Slack sends the payload as application/x-www-form-urlencoded with a 'payload' field
   */
  fastify.post('/v1/slack/interactive', async (request: FastifyRequest, reply: FastifyReply) => {
      // Check if Slack is enabled
      if (!isSlackEnabled()) {
        return reply.status(503).send({ error: 'Slack integration not configured' });
      }

      // Get raw body for signature verification
      // rawBody is captured by our raw-body plugin
      const rawBody = request.rawBody;

      if (!rawBody) {
        fastify.log.warn('Raw body not captured for Slack request');
        return reply.status(400).send({ error: 'Unable to verify request' });
      }

      // Verify Slack signature
      const verification = verifySlackRequest(request, rawBody);
      if (!verification.valid) {
        fastify.log.warn({ error: verification.error }, 'Slack signature verification failed');
        return reply.status(401).send({ error: verification.error });
      }

      // Parse the payload (body is parsed by raw-body plugin)
      const body = request.body as { payload?: string };
      let payload: SlackInteractivePayload;
      try {
        if (!body.payload) {
          return reply.status(400).send({ error: 'Missing payload' });
        }
        payload = JSON.parse(body.payload) as SlackInteractivePayload;
      } catch (err) {
        fastify.log.error({ err }, 'Failed to parse Slack payload');
        return reply.status(400).send({ error: 'Invalid payload JSON' });
      }

      // Only handle block_actions (button clicks)
      if (payload.type !== 'block_actions') {
        return reply.status(200).send(); // Acknowledge but ignore other types
      }

      const action = payload.actions[0];
      if (!action) {
        return reply.status(200).send();
      }

      const approvalId = action.value;
      const isApproved = action.action_id === 'approve_action';
      const decision = isApproved ? 'approved' : 'denied';
      const decidedBy = `slack:${payload.user.id}`;

      fastify.log.info({
        approvalId,
        decision,
        decidedBy,
        actionId: action.action_id,
      }, 'Processing Slack approval decision');

      // Process the approval decision
      const result = await processApprovalDecision(
        approvalId,
        decision,
        decidedBy
      );

      if (!result.success) {
        fastify.log.warn({
          approvalId,
          error: result.error,
        }, 'Approval decision failed');

        // Still return 200 to Slack with an error message
        return reply.status(200).send({
          response_type: 'ephemeral',
          text: result.error ?? 'Failed to process approval',
        });
      }

      // If denied, create receipt and return early
      if (!isApproved) {
        try {
          await createReceipt({
            organizationId: result.approval.organizationId,
            agentId: result.approval.agentId,
            instanceId: 'slack-approval',
            action: result.approval.action,
            resource: result.approval.resource,
            payload: result.approval.payload,
            policyVersion: result.approval.policyVersion ?? 'unknown',
            decision: 'deny',
            riskLevel: result.approval.riskLevel,
            approvalId: result.approval.id,
            approverId: decidedBy,
            metadata: {
              slack_user_id: payload.user.id,
              slack_username: payload.user.username,
              approval_source: 'slack_interactive',
            },
          });

          fastify.log.info({ approvalId, decision }, 'Denial receipt created');
        } catch (err) {
          fastify.log.error({ err, approvalId }, 'Failed to create denial receipt');
        }

        // Update Slack message and return
        try {
          const approval = await getApproval(approvalId);
          if (approval && payload.channel?.id && payload.message?.ts) {
            await updateSlackMessage(
              payload.channel.id,
              payload.message.ts,
              'denied',
              `<@${payload.user.id}>`,
              approval.requestSummary ?? `${result.approval.action} on ${result.approval.resource}`
            );
          }
        } catch (err) {
          fastify.log.error({ err }, 'Failed to update Slack message');
        }

        return reply.status(200).send({
          response_type: 'in_channel',
          replace_original: true,
          text: `❌ Denied by <@${payload.user.id}>`,
          blocks: [
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `❌ *Denied* by <@${payload.user.id}>\n\n_Action: ${result.approval.action} on ${result.approval.resource}_`,
              },
            },
          ],
        });
      }

      // =========================================================================
      // Approved - Execute connector and create receipt
      // =========================================================================
      fastify.log.info({ approvalId }, 'Approval granted, executing connector');

      // Check if connector exists
      const connectorExists = await hasConnector(
        result.approval.organizationId,
        result.approval.action
      );

      let connectorResult: Awaited<ReturnType<typeof executeConnector>> | null = null;
      let executionSuccess = true;
      let executionError: string | undefined;

      if (connectorExists) {
        // Execute connector
        connectorResult = await executeConnector({
          organizationId: result.approval.organizationId,
          action: result.approval.action,
          resource: result.approval.resource,
          payload: result.approval.payload,
          // Use approval ID as idempotency key to prevent duplicate executions
          idempotencyKey: `approval:${approvalId}`,
        });

        executionSuccess = connectorResult.success;
        executionError = connectorResult.error;

        fastify.log.info({
          approvalId,
          connectorId: connectorResult.connectorId,
          success: connectorResult.success,
          statusCode: connectorResult.statusCode,
          durationMs: connectorResult.durationMs,
        }, 'Connector execution completed');
      } else {
        fastify.log.info({ approvalId }, 'No connector configured, skipping execution');
      }

      // Create receipt for the execution result
      try {
        await createReceipt({
          organizationId: result.approval.organizationId,
          agentId: result.approval.agentId,
          instanceId: 'slack-approval',
          action: result.approval.action,
          resource: result.approval.resource,
          payload: result.approval.payload,
          policyVersion: result.approval.policyVersion ?? 'unknown',
          decision: executionSuccess ? 'allow' : 'deny',
          riskLevel: result.approval.riskLevel,
          approvalId: result.approval.id,
          approverId: decidedBy,
          metadata: {
            slack_user_id: payload.user.id,
            slack_username: payload.user.username,
            approval_source: 'slack_interactive',
            connector_executed: connectorExists,
            connector_id: connectorResult?.connectorId,
            connector_name: connectorResult?.connectorName,
            connector_status_code: connectorResult?.statusCode,
            connector_duration_ms: connectorResult?.durationMs,
            connector_error: connectorResult?.error,
            response_hash: connectorResult?.responseHash,
          },
        });

        fastify.log.info({
          approvalId,
          executionSuccess,
        }, 'Execution receipt created');
      } catch (err) {
        fastify.log.error({ err, approvalId }, 'Failed to create execution receipt');
      }

      // Update Slack message
      try {
        const approval = await getApproval(approvalId);
        if (approval && payload.channel?.id && payload.message?.ts) {
          await updateSlackMessage(
            payload.channel.id,
            payload.message.ts,
            'approved',
            `<@${payload.user.id}>`,
            approval.requestSummary ?? `${result.approval.action} on ${result.approval.resource}`
          );
        }
      } catch (err) {
        fastify.log.error({ err }, 'Failed to update Slack message');
      }

      // Build response
      const statusEmoji = executionSuccess ? '✅' : '⚠️';
      const statusText = executionSuccess
        ? `Approved and executed`
        : `Approved but execution failed`;
      const detailText = executionError
        ? `\n\n⚠️ _Error: ${executionError}_`
        : '';

      return reply.status(200).send({
        response_type: 'in_channel',
        replace_original: true,
        text: `${statusEmoji} ${statusText} by <@${payload.user.id}>`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `${statusEmoji} *${statusText}* by <@${payload.user.id}>\n\n_Action: ${result.approval.action} on ${result.approval.resource}_${detailText}`,
            },
          },
        ],
      });
  });

  /**
   * POST /v1/slack/events
   * Slack Events API endpoint (for future use)
   * Handles URL verification challenge and other events
   */
  fastify.post('/v1/slack/events', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!isSlackEnabled()) {
      return reply.status(503).send({ error: 'Slack integration not configured' });
    }

    const rawBody = request.rawBody;

    if (!rawBody) {
      fastify.log.warn('Raw body not captured for Slack events request');
      return reply.status(400).send({ error: 'Unable to verify request' });
    }

    // Verify Slack signature
    const verification = verifySlackRequest(request, rawBody);
    if (!verification.valid) {
      return reply.status(401).send({ error: verification.error });
    }

    const body = request.body as {
      type?: string;
      challenge?: string;
      event?: {
        type: string;
        [key: string]: unknown;
      };
    };

    // Handle URL verification challenge
    if (body.type === 'url_verification' && body.challenge) {
      return reply.status(200).send({ challenge: body.challenge });
    }

    // Handle events (placeholder for future expansion)
    if (body.type === 'event_callback' && body.event) {
      fastify.log.info({ eventType: body.event.type }, 'Received Slack event');
      // Future: handle specific events like message reactions, etc.
    }

    return reply.status(200).send();
  });
}
