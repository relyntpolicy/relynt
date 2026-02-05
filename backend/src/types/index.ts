export * from './auth.js';

export type Decision = 'allow' | 'deny' | 'pending_approval';
export type RiskLevel = 'low' | 'medium' | 'high';

export interface AgentToolCallRequest {
  agent_id: string;
  instance_id: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  idempotency_key?: string;
}

export interface AgentToolCallResponse {
  decision: Decision;
  receipt_id: string;
  approval_id?: string;
  tool_response?: Record<string, unknown>;
  reason?: string;
}

export interface Receipt {
  receipt_id: string;
  timestamp: string;
  agent_id: string;
  instance_id: string;
  action: string;
  resource: string;
  policy_version: string;
  decision: Decision;
  risk_level: RiskLevel;
  request_hash: string;
  response_hash?: string;
  approver?: string;
  signature: string;
  payload: Record<string, unknown>;
}

export interface PolicyResult {
  decision: Decision;
  risk_level: RiskLevel;
  requires_approval: boolean;
  reason?: string;
  policy_version: string;
}

export interface ToolConfig {
  name: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
}
