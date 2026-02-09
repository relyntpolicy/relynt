import { supabaseAdmin } from '../lib/supabase.js';
import { buildApprovalMessage, postSlackMessage, getOrgSlackConfig } from './slack.js';
import type { RiskLevel } from '../types/index.js';

export interface CreateApprovalInput {
  organizationId: string;
  agentId: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  riskLevel: RiskLevel;
  reason?: string;
  idempotencyKey?: string;
  expiresInMinutes?: number;
}

export interface ApprovalResult {
  id: string;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  requestSummary: string;
  slackMessageTs?: string;
  expiresAt?: string;
}

/**
 * Build a human-readable summary for the approval request
 */
function buildRequestSummary(input: CreateApprovalInput): string {
  const parts: string[] = [
    `Action: ${input.action}`,
    `Resource: ${input.resource}`,
    `Risk: ${input.riskLevel.toUpperCase()}`,
  ];

  // Add relevant payload details
  if ('amount' in input.payload) {
    parts.push(`Amount: $${input.payload.amount}`);
  }
  if ('previous_amount' in input.payload && 'amount' in input.payload) {
    parts.push(`Change: $${input.payload.previous_amount} → $${input.payload.amount}`);
  }
  if ('stage' in input.payload) {
    parts.push(`Stage: ${input.payload.stage}`);
  }

  if (input.reason) {
    parts.push(`Reason: ${input.reason}`);
  }

  return parts.join(' | ');
}

/**
 * Create an approval request
 *
 * This function:
 * 1. Creates an approval row in the database
 * 2. Posts a Slack message with approve/deny buttons
 * 3. Updates the approval with Slack message reference
 */
export async function createApproval(input: CreateApprovalInput): Promise<ApprovalResult> {
  const requestSummary = buildRequestSummary(input);

  // Calculate expiration (default 24 hours)
  const expiresAt = input.expiresInMinutes
    ? new Date(Date.now() + input.expiresInMinutes * 60 * 1000).toISOString()
    : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  // Create approval record
  const { data: approval, error: approvalError } = await supabaseAdmin
    .from('approvals')
    .insert({
      organization_id: input.organizationId,
      agent_id: input.agentId,
      action: input.action,
      resource: input.resource,
      payload: input.payload,
      risk_level: input.riskLevel,
      status: 'pending',
      request_summary: requestSummary,
      expires_at: expiresAt,
      idempotency_key: input.idempotencyKey,
    })
    .select('id, status, request_summary, expires_at')
    .single();

  if (approvalError || !approval) {
    throw new Error(`Failed to create approval: ${approvalError?.message ?? 'Unknown error'}`);
  }

  // Try to post Slack message using per-tenant config
  let slackMessageTs: string | undefined;
  try {
    const slackConfig = await getOrgSlackConfig(input.organizationId);

    if (slackConfig && slackConfig.approvalsEnabled) {
      const slackMessage = buildApprovalMessage(
        {
          agent_id: input.agentId,
          instance_id: 'approval',
          action: input.action,
          resource: input.resource,
          payload: input.payload,
        },
        input.riskLevel,
        input.reason,
        approval.id,
        slackConfig.channelId
      );

      const slackResult = await postSlackMessage(slackMessage, slackConfig.botToken);

      if (slackResult.ok && slackResult.ts) {
        slackMessageTs = slackResult.ts;

        // Update approval with Slack message reference
        await supabaseAdmin
          .from('approvals')
          .update({
            slack_message_ts: slackResult.ts,
            slack_channel_id: slackMessage.channel,
          })
          .eq('id', approval.id);
      } else {
        console.error('[Approval] Slack message not posted; check [Slack] log above for reason.');
      }
    } else {
      console.warn(`[Approval] Slack not configured or disabled for org ${input.organizationId}, skipping notification`);
    }
  } catch (err) {
    // Log but don't fail - approval is created, Slack is optional
    console.error('Failed to post Slack message:', err);
  }

  return {
    id: approval.id,
    status: approval.status as 'pending',
    requestSummary: approval.request_summary ?? requestSummary,
    slackMessageTs,
    expiresAt: approval.expires_at ?? undefined,
  };
}

/**
 * Get approval by ID
 */
export async function getApproval(approvalId: string): Promise<{
  id: string;
  organizationId: string;
  agentId: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  riskLevel: RiskLevel;
  requestSummary: string | null;
  decidedAt: string | null;
  decidedBy: string | null;
  decisionReason: string | null;
  createdAt: string;
  expiresAt: string | null;
} | null> {
  const { data, error } = await supabaseAdmin
    .from('approvals')
    .select('*')
    .eq('id', approvalId)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    organizationId: data.organization_id,
    agentId: data.agent_id,
    action: data.action,
    resource: data.resource,
    payload: data.payload as Record<string, unknown>,
    status: data.status as 'pending' | 'approved' | 'denied' | 'expired',
    riskLevel: data.risk_level as RiskLevel,
    requestSummary: data.request_summary,
    decidedAt: data.decided_at,
    decidedBy: data.decided_by,
    decisionReason: data.decision_reason,
    createdAt: data.created_at,
    expiresAt: data.expires_at,
  };
}

/**
 * Check for existing pending approval with same idempotency key
 */
export async function findExistingApproval(
  organizationId: string,
  idempotencyKey: string
): Promise<ApprovalResult | null> {
  const { data, error } = await supabaseAdmin
    .from('approvals')
    .select('id, status, request_summary, slack_message_ts, expires_at')
    .eq('organization_id', organizationId)
    .eq('idempotency_key', idempotencyKey)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    status: data.status as 'pending' | 'approved' | 'denied' | 'expired',
    requestSummary: data.request_summary ?? '',
    slackMessageTs: data.slack_message_ts ?? undefined,
    expiresAt: data.expires_at ?? undefined,
  };
}

/**
 * Process approval decision result
 */
export interface ApprovalDecisionResult {
  success: boolean;
  approval: {
    id: string;
    organizationId: string;
    agentId: string;
    action: string;
    resource: string;
    payload: Record<string, unknown>;
    status: 'approved' | 'denied' | 'expired';
    riskLevel: RiskLevel;
    policyVersion?: string;
  };
  error?: string;
}

/**
 * Process an approval decision (approve or deny)
 *
 * This function:
 * 1. Validates the approval exists and is still pending
 * 2. Checks expiration
 * 3. Updates the approval status with decision details
 * 4. Returns the approval data for receipt creation
 */
export async function processApprovalDecision(
  approvalId: string,
  decision: 'approved' | 'denied',
  decidedBy: string,
  decisionReason?: string
): Promise<ApprovalDecisionResult> {
  // Fetch the approval
  const approval = await getApproval(approvalId);

  if (!approval) {
    return {
      success: false,
      approval: {} as ApprovalDecisionResult['approval'],
      error: 'Approval not found',
    };
  }

  // Check if already decided (replay protection)
  if (approval.status !== 'pending') {
    return {
      success: false,
      approval: {
        id: approval.id,
        organizationId: approval.organizationId,
        agentId: approval.agentId,
        action: approval.action,
        resource: approval.resource,
        payload: approval.payload,
        status: approval.status as 'approved' | 'denied' | 'expired',
        riskLevel: approval.riskLevel,
      },
      error: `Approval already processed with status: ${approval.status}`,
    };
  }

  // Check expiration
  if (approval.expiresAt && new Date(approval.expiresAt) < new Date()) {
    // Mark as expired
    await supabaseAdmin
      .from('approvals')
      .update({
        status: 'expired',
        decided_at: new Date().toISOString(),
      })
      .eq('id', approvalId);

    return {
      success: false,
      approval: {
        id: approval.id,
        organizationId: approval.organizationId,
        agentId: approval.agentId,
        action: approval.action,
        resource: approval.resource,
        payload: approval.payload,
        status: 'expired',
        riskLevel: approval.riskLevel,
      },
      error: 'Approval has expired',
    };
  }

  // decided_by is UUID (references auth.users); for demo/slack use "demo:Name" or slack user id - store null when not a valid UUID
  const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decidedBy);
  const { error: updateError } = await supabaseAdmin
    .from('approvals')
    .update({
      status: decision,
      decided_by: isValidUuid ? decidedBy : null,
      decided_at: new Date().toISOString(),
      decision_reason: decisionReason,
    })
    .eq('id', approvalId);

  if (updateError) {
    return {
      success: false,
      approval: {} as ApprovalDecisionResult['approval'],
      error: `Failed to update approval: ${updateError.message}`,
    };
  }

  // Get policy version from related receipt and update its decision
  const receiptDecision = decision === 'approved' ? 'allow' : 'deny';
  const { data: pendingReceipt } = await supabaseAdmin
    .from('receipts')
    .select('id, policy_version')
    .eq('approval_id', approvalId)
    .eq('decision', 'pending_approval')
    .single();

  if (pendingReceipt) {
    await supabaseAdmin
      .from('receipts')
      .update({ decision: receiptDecision })
      .eq('id', pendingReceipt.id);
  }

  return {
    success: true,
    approval: {
      id: approval.id,
      organizationId: approval.organizationId,
      agentId: approval.agentId,
      action: approval.action,
      resource: approval.resource,
      payload: approval.payload,
      status: decision,
      riskLevel: approval.riskLevel,
      policyVersion: pendingReceipt?.policy_version,
    },
  };
}

/**
 * Mark expired approvals (for scheduled cleanup)
 */
export async function markExpiredApprovals(): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from('approvals')
    .update({
      status: 'expired',
      decided_at: new Date().toISOString(),
    })
    .eq('status', 'pending')
    .lt('expires_at', new Date().toISOString())
    .select('id');

  if (error) {
    console.error('Failed to mark expired approvals:', error);
    return 0;
  }

  return data?.length ?? 0;
}
