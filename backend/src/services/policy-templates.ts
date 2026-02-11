import type { PolicyContent } from './policy.js';

export interface PolicyTemplate {
  id: string;
  name: string;
  description: string;
  content: PolicyContent;
}

export const POLICY_TEMPLATES: PolicyTemplate[] = [
  {
    id: 'crm-deal-updates',
    name: 'CRM Deal Updates',
    description:
      'Allow deal updates with guardrails: deny ownership changes, require approval for large amount changes or closed stages, deny all other CRM actions.',
    content: {
      rules: [
        {
          action: 'update_deal',
          resource_pattern: 'crm:deal:*',
          risk_level: 'medium',
          conditions: {
            deny_fields: ['owner_id', 'owner'],
            max_amount_change: 10000,
            require_approval_if_stage: ['closed_won', 'closed_lost'],
          },
        },
        {
          action: '*',
          resource_pattern: 'crm:*',
          decision: 'deny',
          risk_level: 'high',
        },
      ],
      default_decision: 'deny',
      default_risk_level: 'high',
    },
  },
  {
    id: 'ticketing-operations',
    name: 'Ticketing Operations',
    description:
      'Allow closing tickets and updating severity with approval for high/critical. Deny restricted metadata fields on all ticket actions.',
    content: {
      rules: [
        {
          action: 'close_ticket',
          resource_pattern: 'ticket:*',
          risk_level: 'low',
        },
        {
          action: 'update_severity',
          resource_pattern: 'ticket:*',
          risk_level: 'medium',
          conditions: {
            require_approval_if_stage: ['high', 'critical'],
            deny_fields: ['assigned_team', 'created_by'],
          },
        },
        {
          action: '*',
          resource_pattern: 'ticket:*',
          decision: 'deny',
          risk_level: 'high',
        },
      ],
      default_decision: 'deny',
      default_risk_level: 'high',
    },
  },
];
