import { z } from 'zod';

// Re-export dashboard schemas
export * from './dashboard.js';

// Re-export gateway schemas
export * from './gateway.js';

// Legacy schema for backwards compatibility (includes agent_id in body)
export const legacyAgentToolCallRequestSchema = z.object({
  agent_id: z.string().min(1),
  instance_id: z.string().min(1),
  action: z.string().min(1),
  resource: z.string().min(1),
  payload: z.record(z.unknown()),
  idempotency_key: z.string().optional(),
});

export const decisionSchema = z.enum(['allow', 'deny', 'pending_approval']);
export const riskLevelSchema = z.enum(['low', 'medium', 'high']);

export const agentToolCallResponseSchema = z.object({
  decision: decisionSchema,
  receipt_id: z.string(),
  approval_id: z.string().optional(),
  tool_response: z.record(z.unknown()).optional(),
  reason: z.string().optional(),
});

export const receiptSchema = z.object({
  receipt_id: z.string(),
  timestamp: z.string(),
  agent_id: z.string(),
  instance_id: z.string(),
  action: z.string(),
  resource: z.string(),
  policy_version: z.string(),
  decision: decisionSchema,
  risk_level: riskLevelSchema,
  request_hash: z.string(),
  response_hash: z.string().optional(),
  approver: z.string().optional(),
  signature: z.string(),
  payload: z.record(z.unknown()),
});

export const slackInteractivePayloadSchema = z.object({
  type: z.literal('block_actions'),
  user: z.object({
    id: z.string(),
    username: z.string(),
  }),
  actions: z.array(z.object({
    action_id: z.string(),
    value: z.string(),
  })),
});
