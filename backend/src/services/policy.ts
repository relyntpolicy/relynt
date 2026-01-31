import type { AgentToolCallRequest, PolicyResult, RiskLevel } from '../types/index.js';

const POLICY_VERSION = 'v0.1.0';

interface PolicyRule {
  action: string;
  resource_pattern?: string;
  decision?: 'allow' | 'deny';
  risk_level?: RiskLevel;
  conditions?: {
    max_amount_change?: number;
    require_approval_if_stage?: string[];
    deny_fields?: string[];
  };
}

// Hardcoded policy for v0 - will be loaded from YAML later
const policyRules: PolicyRule[] = [
  {
    action: 'update_deal',
    resource_pattern: 'crm:deal:*',
    risk_level: 'medium',
    conditions: {
      max_amount_change: 10000,
      require_approval_if_stage: ['closed_won', 'closed_lost'],
      deny_fields: ['owner_id'],
    },
  },
  {
    action: '*',
    resource_pattern: '*',
    decision: 'allow',
    risk_level: 'low',
  },
];

function matchPattern(pattern: string, value: string): boolean {
  if (pattern === '*') return true;
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
  return regex.test(value);
}

export function evaluatePolicy(request: AgentToolCallRequest): PolicyResult {
  for (const rule of policyRules) {
    const actionMatch = matchPattern(rule.action, request.action);
    const resourceMatch = !rule.resource_pattern || matchPattern(rule.resource_pattern, request.resource);

    if (!actionMatch || !resourceMatch) continue;

    const risk_level = rule.risk_level ?? 'low';
    let requires_approval = false;
    let reason: string | undefined;

    if (rule.conditions) {
      // Check deny_fields
      if (rule.conditions.deny_fields) {
        for (const field of rule.conditions.deny_fields) {
          if (field in request.payload) {
            return {
              decision: 'deny',
              risk_level: 'high',
              requires_approval: false,
              reason: `Field "${field}" is not allowed to be modified`,
              policy_version: POLICY_VERSION,
            };
          }
        }
      }

      // Check max_amount_change
      if (rule.conditions.max_amount_change !== undefined) {
        const amount = request.payload.amount as number | undefined;
        const previousAmount = request.payload.previous_amount as number | undefined;
        if (amount !== undefined && previousAmount !== undefined) {
          const change = Math.abs(amount - previousAmount);
          if (change > rule.conditions.max_amount_change) {
            requires_approval = true;
            reason = `Amount change $${change} exceeds threshold $${rule.conditions.max_amount_change}`;
          }
        }
      }

      // Check require_approval_if_stage
      if (rule.conditions.require_approval_if_stage) {
        const stage = request.payload.stage as string | undefined;
        if (stage && rule.conditions.require_approval_if_stage.includes(stage)) {
          requires_approval = true;
          reason = reason
            ? `${reason}; Stage "${stage}" requires approval`
            : `Stage "${stage}" requires approval`;
        }
      }
    }

    if (rule.decision === 'deny') {
      return {
        decision: 'deny',
        risk_level,
        requires_approval: false,
        reason: reason ?? 'Denied by policy',
        policy_version: POLICY_VERSION,
      };
    }

    return {
      decision: requires_approval ? 'pending_approval' : 'allow',
      risk_level: requires_approval ? 'high' : risk_level,
      requires_approval,
      reason,
      policy_version: POLICY_VERSION,
    };
  }

  // Default deny if no rules match
  return {
    decision: 'deny',
    risk_level: 'high',
    requires_approval: false,
    reason: 'No matching policy rule',
    policy_version: POLICY_VERSION,
  };
}
