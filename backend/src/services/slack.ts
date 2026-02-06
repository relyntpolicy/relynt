import crypto from 'node:crypto';
import { getSlackConfig, isSlackEnabled } from '../config.js';
import type { AgentToolCallRequest, RiskLevel } from '../types/index.js';

export interface SlackMessage {
  channel: string;
  text: string;
  blocks: unknown[];
}

export function verifySlackSignature(
  signature: string,
  timestamp: string,
  body: string
): boolean {
  if (!isSlackEnabled()) {
    return false;
  }

  const { signingSecret } = getSlackConfig();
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

export function buildApprovalMessage(
  request: AgentToolCallRequest,
  risk_level: RiskLevel,
  reason: string | undefined,
  approval_id: string
): SlackMessage {
  const { channelId } = getSlackConfig();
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

export async function postSlackMessage(message: SlackMessage): Promise<{ ok: boolean; ts?: string }> {
  if (!isSlackEnabled()) {
    console.warn('Slack is not configured, skipping message post');
    return { ok: false };
  }

  const { botToken } = getSlackConfig();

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
 * Update a Slack message after approval decision
 */
export async function updateSlackMessage(
  channelId: string,
  messageTs: string,
  decision: 'approved' | 'denied' | 'expired',
  decidedBy: string,
  originalText: string
): Promise<{ ok: boolean }> {
  if (!isSlackEnabled()) {
    return { ok: false };
  }

  const { botToken } = getSlackConfig();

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
