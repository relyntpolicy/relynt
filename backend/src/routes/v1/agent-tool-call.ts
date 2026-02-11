import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { agentToolCallRequestSchema, type AgentToolCallRequest, type AgentToolCallResponse } from '../../schemas/gateway.js';
import { authenticateAgent } from '../../services/agent-auth.js';
import { evaluatePolicyForAgent } from '../../services/policy.js';
import { createReceipt, findReceiptByIdempotencyKey } from '../../services/receipt.js';
import { hashPayload } from '../../services/hash.js';
import { createApproval, findExistingApproval } from '../../services/approval.js';
import { executeConnector, hasConnector } from '../../services/connector.js';
import { getOrgSlackConfig } from '../../services/slack.js';

/**
 * Agent Tool Call Gateway
 *
 * This is the main gateway endpoint for AI agents to request authorization
 * for write actions.
 *
 * Authentication:
 *   Authorization: Bearer <agent_id>:<secret>
 *
 * The agent_id and secret are issued via the dashboard API when rotating
 * agent credentials.
 *
 * Flow:
 * 1. Authenticate agent credentials
 * 2. Check idempotency key for duplicate requests
 * 3. Load and evaluate organization policy
 * 4. Create receipt for the decision
 * 5. If pending_approval, create approval request
 * 6. Return response with receipt_id
 */
export async function agentToolCallRoutes(fastify: FastifyInstance) {
  fastify.post<{
    Body: AgentToolCallRequest;
  }>('/v1/agent-tool-call', async (request: FastifyRequest, reply: FastifyReply) => {
    const startTime = Date.now();

    // =========================================================================
    // Step 1: Authenticate agent credentials
    // =========================================================================
    const authHeader = request.headers.authorization;
    const authResult = await authenticateAgent(authHeader);

    if (!authResult.success) {
      request.log.warn(
        { code: authResult.error.code, agentId: authResult.error.agentId },
        'Agent authentication failed'
      );

      const statusCode = authResult.error.code === 'MISSING_AUTH' ? 401 : 403;
      return reply.status(statusCode).send({
        error: {
          code: authResult.error.code,
          message: authResult.error.message,
        },
      });
    }

    const { agentId, organizationId, agentName } = authResult.data;

    request.log.info({
      agentId,
      agentName,
      organizationId,
    }, 'Agent authenticated');

    // =========================================================================
    // Step 2: Validate request body
    // =========================================================================
    const parseResult = agentToolCallRequestSchema.safeParse(request.body);

    if (!parseResult.success) {
      return reply.status(400).send({
        error: {
          code: 'INVALID_REQUEST',
          message: 'Invalid request body',
          details: parseResult.error.flatten(),
        },
      });
    }

    const body = parseResult.data;

    // Resolve idempotency key: prefer Idempotency-Key header, fall back to body field
    const idempotencyKey =
      (request.headers['idempotency-key'] as string | undefined) ??
      body.idempotency_key ??
      undefined;

    request.log.info({
      action: body.action,
      resource: body.resource,
      instanceId: body.instance_id,
      hasIdempotencyKey: !!idempotencyKey,
    }, 'Processing tool call request');

    // =========================================================================
    // Step 3: Check idempotency key for duplicate requests
    // =========================================================================
    if (idempotencyKey) {
      const existingReceipt = await findReceiptByIdempotencyKey(organizationId, idempotencyKey, agentId);

      if (existingReceipt) {
        // Verify request hash matches — reject if the same key is reused with a different payload
        const currentRequestHash = hashPayload(body.payload);
        if (existingReceipt.requestHash !== currentRequestHash) {
          request.log.warn(
            { idempotencyKey, existingReceiptId: existingReceipt.id },
            'Idempotency key reused with different request payload'
          );
          return reply.status(409).send({
            error: {
              code: 'IDEMPOTENCY_CONFLICT',
              message:
                'This Idempotency-Key has already been used with a different request payload. Use a new key for different requests.',
            },
          });
        }

        request.log.info({ receiptId: existingReceipt.id }, 'Returning cached response for idempotency key');

        const response: AgentToolCallResponse = {
          decision: existingReceipt.decision,
          receipt_id: existingReceipt.id,
          approval_id: existingReceipt.approvalId,
          policy_version: existingReceipt.policyVersion,
          risk_level: existingReceipt.riskLevel,
          reason: 'Cached response (idempotency)',
        };

        return reply.status(200).send(response);
      }
    }

    // =========================================================================
    // Step 4: Load and evaluate organization policy
    // =========================================================================
    const policyResult = await evaluatePolicyForAgent(agentId, organizationId, {
      action: body.action,
      resource: body.resource,
      payload: body.payload,
    });

    request.log.info({
      decision: policyResult.decision,
      riskLevel: policyResult.riskLevel,
      policyVersion: policyResult.policyVersion,
      reason: policyResult.reason,
    }, 'Policy evaluated');

    // =========================================================================
    // Step 5: Handle DENY decision
    // =========================================================================
    if (policyResult.decision === 'deny') {
      const receipt = await createReceipt({
        organizationId,
        agentId,
        instanceId: body.instance_id,
        action: body.action,
        resource: body.resource,
        payload: body.payload,
        policyVersion: policyResult.policyVersion,
        decision: 'deny',
        riskLevel: policyResult.riskLevel,
        idempotencyKey,
        metadata: {
          agentName,
          evaluationTimeMs: Date.now() - startTime,
        },
      });

      request.log.info({ receiptId: receipt.id }, 'Request denied, receipt created');

      const response: AgentToolCallResponse = {
        decision: 'deny',
        receipt_id: receipt.id,
        reason: policyResult.reason,
        policy_version: policyResult.policyVersion,
        risk_level: policyResult.riskLevel,
      };

      return reply.status(200).send(response);
    }

    // =========================================================================
    // Step 6: Handle PENDING_APPROVAL decision
    // =========================================================================
    if (policyResult.decision === 'pending_approval') {
      // Verify Slack is configured for this org before creating an approval
      // that cannot be delivered. Fail closed: deny if Slack is not available.
      const orgSlackConfig = await getOrgSlackConfig(organizationId);
      if (!orgSlackConfig || !orgSlackConfig.approvalsEnabled) {
        const receipt = await createReceipt({
          organizationId,
          agentId,
          instanceId: body.instance_id,
          action: body.action,
          resource: body.resource,
          payload: body.payload,
          policyVersion: policyResult.policyVersion,
          decision: 'deny',
          riskLevel: policyResult.riskLevel,
          idempotencyKey,
          metadata: {
            agentName,
            evaluationTimeMs: Date.now() - startTime,
            deny_reason: 'slack_not_configured',
          },
        });

        request.log.warn({ receiptId: receipt.id }, 'Approval required but Slack not configured — denied');

        const response: AgentToolCallResponse = {
          decision: 'deny',
          receipt_id: receipt.id,
          reason: 'Approval required but Slack approvals are not configured for this organization',
          policy_version: policyResult.policyVersion,
          risk_level: policyResult.riskLevel,
        };

        return reply.status(200).send(response);
      }

      // Check for existing pending approval with same idempotency key
      let approval;
      if (idempotencyKey) {
        const existingApproval = await findExistingApproval(organizationId, idempotencyKey);
        if (existingApproval && existingApproval.status === 'pending') {
          approval = existingApproval;
          request.log.info({ approvalId: approval.id }, 'Using existing pending approval');
        }
      }

      // Create new approval if needed
      if (!approval) {
        approval = await createApproval({
          organizationId,
          agentId,
          action: body.action,
          resource: body.resource,
          payload: body.payload,
          riskLevel: policyResult.riskLevel,
          reason: policyResult.reason,
          idempotencyKey,
          expiresInMinutes: 24 * 60, // 24 hours
        });

        request.log.info({ approvalId: approval.id }, 'Approval request created');
      }

      // Create receipt for pending decision
      const receipt = await createReceipt({
        organizationId,
        agentId,
        instanceId: body.instance_id,
        action: body.action,
        resource: body.resource,
        payload: body.payload,
        policyVersion: policyResult.policyVersion,
        decision: 'pending_approval',
        riskLevel: policyResult.riskLevel,
        approvalId: approval.id,
        idempotencyKey,
        metadata: {
          agentName,
          evaluationTimeMs: Date.now() - startTime,
          approvalExpiresAt: approval.expiresAt,
        },
      });

      request.log.info({
        receiptId: receipt.id,
        approvalId: approval.id,
      }, 'Pending approval receipt created');

      const response: AgentToolCallResponse = {
        decision: 'pending_approval',
        receipt_id: receipt.id,
        approval_id: approval.id,
        reason: policyResult.reason ?? 'Approval required',
        policy_version: policyResult.policyVersion,
        risk_level: policyResult.riskLevel,
      };

      // Return 202 Accepted for pending approval
      return reply.status(202).send(response);
    }

    // =========================================================================
    // Step 7: Handle ALLOW decision - Execute connector and create receipt
    // =========================================================================

    // Check if connector exists for this action
    const connectorExists = await hasConnector(organizationId, body.action);

    if (!connectorExists) {
      // No connector configured - just create receipt for the allow decision
      const receipt = await createReceipt({
        organizationId,
        agentId,
        instanceId: body.instance_id,
        action: body.action,
        resource: body.resource,
        payload: body.payload,
        policyVersion: policyResult.policyVersion,
        decision: 'allow',
        riskLevel: policyResult.riskLevel,
        idempotencyKey,
        metadata: {
          agentName,
          evaluationTimeMs: Date.now() - startTime,
          note: 'No connector configured for action',
        },
      });

      request.log.info({ receiptId: receipt.id }, 'Request allowed (no connector)');

      const response: AgentToolCallResponse = {
        decision: 'allow',
        receipt_id: receipt.id,
        reason: policyResult.reason ?? 'Allowed (no connector)',
        policy_version: policyResult.policyVersion,
        risk_level: policyResult.riskLevel,
      };

      return reply.status(200).send(response);
    }

    // Execute connector
    request.log.info({ action: body.action }, 'Executing connector');

    const connectorResult = await executeConnector({
      organizationId,
      action: body.action,
      resource: body.resource,
      payload: body.payload,
      idempotencyKey,
    });

    request.log.info({
      connectorId: connectorResult.connectorId,
      success: connectorResult.success,
      statusCode: connectorResult.statusCode,
      durationMs: connectorResult.durationMs,
    }, 'Connector execution completed');

    // Create receipt with connector result
    const receipt = await createReceipt({
      organizationId,
      agentId,
      instanceId: body.instance_id,
      action: body.action,
      resource: body.resource,
      payload: body.payload,
      policyVersion: policyResult.policyVersion,
      decision: connectorResult.success ? 'allow' : 'deny',
      riskLevel: policyResult.riskLevel,
      idempotencyKey,
      metadata: {
        agentName,
        evaluationTimeMs: Date.now() - startTime,
        connectorId: connectorResult.connectorId,
        connectorName: connectorResult.connectorName,
        connectorStatusCode: connectorResult.statusCode,
        connectorDurationMs: connectorResult.durationMs,
        connectorError: connectorResult.error,
        responseHash: connectorResult.responseHash,
      },
    });

    request.log.info({
      receiptId: receipt.id,
      connectorSuccess: connectorResult.success,
    }, 'Receipt created with connector result');

    const response: AgentToolCallResponse = {
      decision: connectorResult.success ? 'allow' : 'deny',
      receipt_id: receipt.id,
      tool_response: connectorResult.success ? connectorResult.responseBody as Record<string, unknown> : undefined,
      reason: connectorResult.success
        ? policyResult.reason
        : `Connector failed: ${connectorResult.error}`,
      policy_version: policyResult.policyVersion,
      risk_level: policyResult.riskLevel,
    };

    return reply.status(connectorResult.success ? 200 : 502).send(response);
  });
}
