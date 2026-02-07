/**
 * Configuration for the Relynt client.
 */
export interface RelyntClientConfig {
  /** Base URL of the Relynt gateway (e.g. "http://localhost:3001") */
  baseUrl: string;
  /**
   * Agent secret in the format returned by credential rotation.
   * Sent as `Authorization: Bearer <agentSecret>`.
   * The secret already embeds the agent ID.
   */
  agentSecret: string;
  /** Optional request timeout in milliseconds (default: 30000) */
  timeoutMs?: number;
}

/**
 * Parameters for requesting an action through the gateway.
 */
export interface RequestActionParams {
  /** Operation string, e.g. "update_deal" */
  action: string;
  /** Resource identifier, e.g. "crm:deal:123" */
  resource: string;
  /** Payload for the action */
  payload: Record<string, unknown>;
  /** Optional idempotency key to prevent duplicate processing */
  idempotencyKey?: string;
  /** Optional instance identifier for the agent run */
  instanceId?: string;
}

export type Decision = "allow" | "deny" | "pending_approval";
export type RiskLevel = "low" | "medium" | "high";

/**
 * Response from the gateway after requesting an action.
 */
export interface ActionResult {
  /** The policy decision */
  decision: Decision;
  /** Unique receipt ID for the audit trail */
  receiptId: string;
  /** Present when decision is "pending_approval" */
  approvalId?: string;
  /** Tool/connector response when the action was executed */
  toolResponse?: Record<string, unknown>;
  /** Human-readable reason for the decision */
  reason?: string;
  /** Risk level assigned by the policy */
  riskLevel?: RiskLevel;
  /** Policy version that evaluated the request */
  policyVersion?: string;
}

/**
 * Parameters for polling an approval.
 */
export interface PollApprovalParams {
  /** The approval ID returned from a pending_approval decision */
  approvalId: string;
  /** Polling interval in milliseconds (default: 3000) */
  intervalMs?: number;
  /** Total timeout in milliseconds (default: 300000 = 5 min) */
  timeoutMs?: number;
}

export type ApprovalStatus = "pending" | "approved" | "denied" | "expired";

/**
 * Result of polling an approval to completion.
 */
export interface ApprovalResult {
  /** Final status of the approval */
  status: ApprovalStatus;
  /** Who made the decision (e.g. Slack user) */
  decidedBy?: string;
  /** When the decision was made (ISO 8601) */
  decidedAt?: string;
}
