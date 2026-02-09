import crypto from 'node:crypto';
import { config } from '../config.js';
import { supabaseAdmin } from '../lib/supabase.js';
import type { AgentToolCallRequest, RiskLevel } from '../types/index.js';

export interface SlackMessage {
  channel: string;
  text: string;
  blocks: unknown[];
}

/**
 * Per-tenant Slack configuration resolved at runtime.
 * Returned by getOrgSlackConfig().
 */
export interface OrgSlackConfig {
  botToken: string;
  channelId: string;
  channelName: string | null;
  approvalsEnabled: boolean;
  teamId: string;
  teamName: string | null;
}

/**
 * Look up Slack configuration for a specific organization.
 *
 * All tenants share the global Relynt Slack App (SLACK_BOT_TOKEN).
 * Each tenant configures their own channel via organization_slack_settings.
 * Per-tenant installations (OAuth) override the global token when present.
 * Returns null if no bot token is available or the tenant has no channel configured.
 */
export async function getOrgSlackConfig(organizationId: string): Promise<OrgSlackConfig | null> {
  // Always fetch the tenant's channel settings
  const { data: settings } = await supabaseAdmin
    .from('organization_slack_settings')
    .select('approvals_enabled, slack_channel_id, slack_channel_name')
    .eq('organization_id', organizationId)
    .maybeSingle();

  // Tenant must have a channel configured
  if (!settings?.slack_channel_id) {
    return null;
  }

  // Resolve bot token: per-tenant installation first, then global
  let botToken: string | null = null;
  let teamId = 'global';
  let teamName: string | null = null;

  const encryptionKey = config.SECRETS_ENCRYPTION_KEY;
  if (encryptionKey) {
    const { data: installData } = await supabaseAdmin
      .from('organization_slack_installations')
      .select('slack_team_id, slack_team_name')
      .eq('organization_id', organizationId)
      .maybeSingle();

    if (installData) {
      const { data: decryptedToken } = await supabaseAdmin.rpc('get_slack_bot_token', {
        p_organization_id: organizationId,
        p_encryption_key: encryptionKey,
      });

      if (decryptedToken) {
        botToken = decryptedToken;
        teamId = installData.slack_team_id;
        teamName = installData.slack_team_name ?? null;
      }
    }
  }

  // Fall back to global bot token
  if (!botToken && config.SLACK_BOT_TOKEN) {
    botToken = config.SLACK_BOT_TOKEN;
  }

  if (!botToken) {
    return null;
  }

  return {
    botToken,
    channelId: settings.slack_channel_id,
    channelName: settings.slack_channel_name ?? null,
    approvalsEnabled: settings.approvals_enabled ?? true,
    teamId,
    teamName,
  };
}

export function verifySlackSignature(
  signature: string,
  timestamp: string,
  body: string
): boolean {
  // Signing secret is always global (one Relynt Slack app)
  const signingSecret = config.SLACK_SIGNING_SECRET;
  if (!signingSecret) {
    return false;
  }

  const sigBasestring = `v0:${timestamp}:${body}`;
  const expectedSignature = 'v0=' + crypto
    .createHmac('sha256', signingSecret)
    .update(sigBasestring)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

/**
 * Build an approval message for Slack.
 *
 * @param channelId - Target channel (from per-tenant config)
 */
export function buildApprovalMessage(
  request: AgentToolCallRequest,
  risk_level: RiskLevel,
  reason: string | undefined,
  approval_id: string,
  channelId: string
): SlackMessage {
  const riskEmoji = risk_level === 'high' ? '🔴' : risk_level === 'medium' ? '🟡' : '🟢';

  // Build diff-style fields if amount change is present
  const diffFields: string[] = [];
  if ('previous_amount' in request.payload && 'amount' in request.payload) {
    diffFields.push(`- Amount: $${request.payload.previous_amount} → $${request.payload.amount}`);
  }
  if ('stage' in request.payload) {
    diffFields.push(`- Stage: ${request.payload.stage}`);
  }

  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `${riskEmoji} Approval Required`,
      },
    },
    {
      type: 'section',
      fields: [
        { type: 'mrkdwn', text: `*Agent:*\n${request.agent_id}` },
        { type: 'mrkdwn', text: `*Instance:*\n${request.instance_id}` },
        { type: 'mrkdwn', text: `*Action:*\n${request.action}` },
        { type: 'mrkdwn', text: `*Resource:*\n${request.resource}` },
      ],
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Risk Level:* ${risk_level.toUpperCase()}\n*Reason:* ${reason ?? 'Requires human approval'}`,
      },
    },
  ];

  if (diffFields.length > 0) {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Changes:*\n\`\`\`\n${diffFields.join('\n')}\n\`\`\``,
      },
    });
  }

  blocks.push({
    type: 'actions',
    // @ts-expect-error - Slack block kit types
    elements: [
      {
        type: 'button',
        text: { type: 'plain_text', text: 'Approve' },
        style: 'primary',
        action_id: 'approve_action',
        value: approval_id,
      },
      {
        type: 'button',
        text: { type: 'plain_text', text: 'Deny' },
        style: 'danger',
        action_id: 'deny_action',
        value: approval_id,
      },
    ],
  });

  return {
    channel: channelId,
    text: `Approval required for ${request.action} on ${request.resource}`,
    blocks,
  };
}

/**
 * Post a message to Slack.
 *
 * @param message - The message to post
 * @param botToken - Bot token to use (from per-tenant config)
 */
export async function postSlackMessage(
  message: SlackMessage,
  botToken: string
): Promise<{ ok: boolean; ts?: string }> {
  const response = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });

  const result = (await response.json()) as { ok: boolean; ts?: string; error?: string };
  if (!result.ok) {
    console.error('[Slack] chat.postMessage failed:', result.error ?? response.status, JSON.stringify(result));
  }
  return result;
}

/**
 * Update a Slack message after approval decision.
 *
 * @param botToken - Bot token to use (from per-tenant config)
 */
export async function updateSlackMessage(
  channelId: string,
  messageTs: string,
  decision: 'approved' | 'denied' | 'expired',
  decidedBy: string,
  originalText: string,
  botToken: string
): Promise<{ ok: boolean }> {
  const emoji = decision === 'approved' ? '✅' : decision === 'denied' ? '❌' : '⏰';
  const actionText = decision === 'approved' ? 'Approved' : decision === 'denied' ? 'Denied' : 'Expired';

  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `${emoji} *${actionText}* by ${decidedBy}\n\n_Original request: ${originalText}_`,
      },
    },
  ];

  const response = await fetch('https://slack.com/api/chat.update', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      channel: channelId,
      ts: messageTs,
      text: `${actionText} by ${decidedBy}`,
      blocks,
    }),
  });

  return response.json() as Promise<{ ok: boolean }>;
}
