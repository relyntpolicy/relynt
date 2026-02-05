import { z } from 'zod';

/**
 * Agent tool call request schema
 *
 * This is the main request body for the gateway endpoint.
 * Note: agent_id is NOT in the body - it comes from authentication.
 */
export const agentToolCallRequestSchema = z.object({
  /** Unique instance identifier for the agent session */
  instance_id: z.string().min(1, 'instance_id is required'),

  /** The action to perform (e.g., "update_deal", "create_ticket") */
  action: z.string().min(1, 'action is required'),

  /** The resource being acted upon (e.g., "crm:deal:123", "tickets:456") */
  resource: z.string().min(1, 'resource is required'),

  /** Action-specific payload data */
  payload: z.record(z.unknown()).default({}),

  /** Optional idempotency key for deduplication */
  idempotency_key: z.string().max(255).optional(),
});

export type AgentToolCallRequest = z.infer<typeof agentToolCallRequestSchema>;

/**
 * Agent tool call response schema
 */
export const agentToolCallResponseSchema = z.object({
  /** The decision made by the gateway */
  decision: z.enum(['allow', 'deny', 'pending_approval']),

  /** Unique receipt ID for this request */
  receipt_id: z.string(),

  /** Approval ID (only present when decision is pending_approval) */
  approval_id: z.string().optional(),

  /** Response from the tool/connector (only present when decision is allow and connector executed) */
  tool_response: z.record(z.unknown()).optional(),

  /** Human-readable reason for the decision */
  reason: z.string().optional(),

  /** Policy version used for evaluation */
  policy_version: z.string(),

  /** Risk level assigned to this request */
  risk_level: z.enum(['low', 'medium', 'high']),
});

export type AgentToolCallResponse = z.infer<typeof agentToolCallResponseSchema>;

/**
 * Gateway error response schema
 */
export const gatewayErrorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

export type GatewayErrorResponse = z.infer<typeof gatewayErrorResponseSchema>;
