import type { FastifyInstance } from 'fastify';
import { verifySlackSignature } from '../../services/slack.js';
import { createReceipt, getReceipt } from '../../services/receipt.js';

// In-memory store for v0 - would use Supabase in production
const pendingApprovals = new Map<string, {
  receipt_id: string;
  request: {
    agent_id: string;
    instance_id: string;
    action: string;
    resource: string;
    payload: Record<string, unknown>;
    policy_version: string;
    risk_level: 'low' | 'medium' | 'high';
  };
}>();

// Export for use in agent-tool-call route
export function storePendingApproval(approval_id: string, data: typeof pendingApprovals extends Map<string, infer V> ? V : never) {
  pendingApprovals.set(approval_id, data);
}

export async function slackRoutes(fastify: FastifyInstance) {
  fastify.post('/v1/slack/interactive', async (request, reply) => {
    const signature = request.headers['x-slack-signature'] as string;
    const timestamp = request.headers['x-slack-request-timestamp'] as string;
    const rawBody = JSON.stringify(request.body);

    // Verify Slack signature
    if (!signature || !timestamp || !verifySlackSignature(signature, timestamp, rawBody)) {
      return reply.status(401).send({ error: 'Invalid Slack signature' });
    }

    // Parse the payload (Slack sends it URL-encoded)
    const body = request.body as { payload?: string };
    if (!body.payload) {
      return reply.status(400).send({ error: 'Missing payload' });
    }

    const payload = JSON.parse(body.payload) as {
      type: string;
      user: { id: string; username: string };
      actions: Array<{ action_id: string; value: string }>;
    };

    if (payload.type !== 'block_actions') {
      return reply.status(200).send(); // Acknowledge but ignore
    }

    const action = payload.actions[0];
    if (!action) {
      return reply.status(200).send();
    }

    const approval_id = action.value;
    const pending = pendingApprovals.get(approval_id);

    if (!pending) {
      return reply.status(200).send({ text: 'Approval request not found or already processed' });
    }

    const isApproved = action.action_id === 'approve_action';
    const approver = `slack:${payload.user.id}`;

    // Get original pending receipt to link (reserved for future use)
    const _originalReceipt = await getReceipt(pending.receipt_id);
    void _originalReceipt;

    // Create final receipt
    await createReceipt({
      agent_id: pending.request.agent_id,
      instance_id: pending.request.instance_id,
      action: pending.request.action,
      resource: pending.request.resource,
      payload: pending.request.payload,
      policy_version: pending.request.policy_version,
      decision: isApproved ? 'allow' : 'deny',
      risk_level: pending.request.risk_level,
      approver,
    });

    // Remove from pending
    pendingApprovals.delete(approval_id);

    // TODO: If approved, execute the connector and create another receipt with response_hash

    return reply.status(200).send({
      text: isApproved
        ? `✅ Approved by <@${payload.user.id}>`
        : `❌ Denied by <@${payload.user.id}>`,
    });
  });
}
