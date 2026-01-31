import type { FastifyInstance } from 'fastify';
import crypto from 'node:crypto';
import { agentToolCallRequestSchema } from '../../schemas/index.js';
import { evaluatePolicy } from '../../services/policy.js';
import { createReceipt } from '../../services/receipt.js';
import { executeConnector } from '../../services/connector.js';
import { buildApprovalMessage, postSlackMessage } from '../../services/slack.js';
import type { AgentToolCallRequest, AgentToolCallResponse } from '../../types/index.js';

export async function agentToolCallRoutes(fastify: FastifyInstance) {
  fastify.post<{ Body: AgentToolCallRequest }>('/v1/agent-tool-call', async (request, reply) => {
    const parseResult = agentToolCallRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.flatten(),
      });
    }

    const body = parseResult.data;

    // Evaluate policy
    const policyResult = evaluatePolicy(body);

    // Handle immediate deny
    if (policyResult.decision === 'deny') {
      const receipt = await createReceipt({
        ...body,
        policy_version: policyResult.policy_version,
        decision: 'deny',
        risk_level: policyResult.risk_level,
      });

      const response: AgentToolCallResponse = {
        decision: 'deny',
        receipt_id: receipt.receipt_id,
        reason: policyResult.reason,
      };
      return reply.status(200).send(response);
    }

    // Handle pending approval
    if (policyResult.requires_approval) {
      const approval_id = `apr_${crypto.randomUUID()}`;

      const receipt = await createReceipt({
        ...body,
        policy_version: policyResult.policy_version,
        decision: 'pending_approval',
        risk_level: policyResult.risk_level,
      });

      // Post to Slack
      const slackMessage = buildApprovalMessage(
        body,
        policyResult.risk_level,
        policyResult.reason,
        approval_id
      );
      await postSlackMessage(slackMessage);

      // Store approval request (in-memory for v0, would use Supabase in production)
      // This would be stored with: approval_id, receipt_id, request body, status

      const response: AgentToolCallResponse = {
        decision: 'pending_approval',
        receipt_id: receipt.receipt_id,
        approval_id,
        reason: policyResult.reason,
      };
      return reply.status(202).send(response);
    }

    // Handle allow - execute connector
    const connectorResult = await executeConnector(body.action, body.resource, body.payload);

    const receipt = await createReceipt({
      ...body,
      policy_version: policyResult.policy_version,
      decision: 'allow',
      risk_level: policyResult.risk_level,
      response_hash: connectorResult.response_hash,
    });

    const response: AgentToolCallResponse = {
      decision: 'allow',
      receipt_id: receipt.receipt_id,
      tool_response: connectorResult.response,
      reason: connectorResult.success ? undefined : connectorResult.error,
    };
    return reply.status(200).send(response);
  });
}
