import { supabaseAdmin } from '../lib/supabase.js';
import type { RiskLevel } from '../types/index.js';

/**
 * Policy rule structure (from policy version content)
 */
export interface PolicyRule {
  action: string;
  resource_pattern?: string;
  decision?: 'allow' | 'deny';
  risk_level?: RiskLevel;
  conditions?: {
    max_amount_change?: number;
    require_approval_if_stage?: string[];
    deny_fields?: string[];
    require_approval_always?: boolean;
  };
}

/**
 * Policy content structure
 */
export interface PolicyContent {
  rules: PolicyRule[];
  default_decision?: 'allow' | 'deny';
  default_risk_level?: RiskLevel;
}

/**
 * Policy evaluation result
 */
export interface PolicyEvaluationResult {
  decision: 'allow' | 'deny' | 'pending_approval';
  riskLevel: RiskLevel;
  requiresApproval: boolean;
  reason?: string;
  policyVersion: string;
  policyId: string;
}

/**
 * Request to evaluate
 */
export interface PolicyEvaluationRequest {
  action: string;
  resource: string;
  payload: Record<string, unknown>;
}

/**
 * Cached policy for an organization
 */
interface CachedPolicy {
  content: PolicyContent;
  version: string;
  policyId: string;
  loadedAt: number;
}

// Simple in-memory cache (5 minute TTL)
const policyCache = new Map<string, CachedPolicy>();
const CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Load the active policy version for an organization
 */
async function loadActivePolicy(organizationId: string): Promise<CachedPolicy | null> {
  // Check cache
  const cached = policyCache.get(organizationId);
  if (cached && Date.now() - cached.loadedAt < CACHE_TTL_MS) {
    return cached;
  }

  // Load from database
  const { data, error } = await supabaseAdmin
    .from('policy_versions')
    .select(`
      id,
      policy_id,
      version,
      content,
      policies!inner (
        id,
        organization_id,
        is_active
      )
    `)
    .eq('is_published', true)
    .eq('policies.organization_id', organizationId)
    .eq('policies.is_active', true)
    .order('version', { ascending: false })
    .limit(1)
    .single();

  if (error || !data) {
    // No active policy found
    return null;
  }

  const policy: CachedPolicy = {
    content: data.content as PolicyContent,
    version: `v${data.version}`,
    policyId: data.policy_id,
    loadedAt: Date.now(),
  };

  policyCache.set(organizationId, policy);
  return policy;
}

/**
 * Check if a pattern matches a value
 * Supports * as wildcard
 */
function matchPattern(pattern: string, value: string): boolean {
  if (pattern === '*') return true;
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
  return regex.test(value);
}

/**
 * Default policy rules when no organization policy is configured
 */
const DEFAULT_POLICY: PolicyContent = {
  rules: [
    {
      action: '*',
      resource_pattern: '*',
      decision: 'deny',
      risk_level: 'high',
    },
  ],
  default_decision: 'deny',
  default_risk_level: 'high',
};

/**
 * Evaluate policy for an organization
 *
 * @param organizationId - The organization to evaluate policy for
 * @param request - The request to evaluate
 * @returns Policy evaluation result
 */
export async function evaluatePolicyForOrg(
  organizationId: string,
  request: PolicyEvaluationRequest
): Promise<PolicyEvaluationResult> {
  // Load active policy
  const policy = await loadActivePolicy(organizationId);

  // Use default deny policy if none configured
  const content = policy?.content ?? DEFAULT_POLICY;
  const policyVersion = policy?.version ?? 'default';
  const policyId = policy?.policyId ?? 'none';

  const rules = content.rules ?? [];
  const defaultDecision = content.default_decision ?? 'deny';
  const defaultRiskLevel = content.default_risk_level ?? 'high';

  // Evaluate rules in order
  for (const rule of rules) {
    const actionMatch = matchPattern(rule.action, request.action);
    const resourceMatch = !rule.resource_pattern || matchPattern(rule.resource_pattern, request.resource);

    if (!actionMatch || !resourceMatch) continue;

    const riskLevel = rule.risk_level ?? defaultRiskLevel;
    let requiresApproval = false;
    let reason: string | undefined;

    // Evaluate conditions
    if (rule.conditions) {
      // Check deny_fields first (immediate deny)
      if (rule.conditions.deny_fields) {
        for (const field of rule.conditions.deny_fields) {
          if (field in request.payload) {
            return {
              decision: 'deny',
              riskLevel: 'high',
              requiresApproval: false,
              reason: `Field "${field}" is not allowed to be modified`,
              policyVersion,
              policyId,
            };
          }
        }
      }

      // Check require_approval_always
      if (rule.conditions.require_approval_always) {
        requiresApproval = true;
        reason = 'This action always requires approval';
      }

      // Check max_amount_change
      if (rule.conditions.max_amount_change !== undefined) {
        const amount = request.payload.amount as number | undefined;
        const previousAmount = request.payload.previous_amount as number | undefined;
        if (amount !== undefined && previousAmount !== undefined) {
          const change = Math.abs(amount - previousAmount);
          if (change > rule.conditions.max_amount_change) {
            requiresApproval = true;
            reason = reason
              ? `${reason}; Amount change $${change} exceeds threshold $${rule.conditions.max_amount_change}`
              : `Amount change $${change} exceeds threshold $${rule.conditions.max_amount_change}`;
          }
        }
      }

      // Check require_approval_if_stage
      if (rule.conditions.require_approval_if_stage) {
        const stage = request.payload.stage as string | undefined;
        if (stage && rule.conditions.require_approval_if_stage.includes(stage)) {
          requiresApproval = true;
          reason = reason
            ? `${reason}; Stage "${stage}" requires approval`
            : `Stage "${stage}" requires approval`;
        }
      }
    }

    // Check explicit decision
    if (rule.decision === 'deny') {
      return {
        decision: 'deny',
        riskLevel,
        requiresApproval: false,
        reason: reason ?? 'Denied by policy rule',
        policyVersion,
        policyId,
      };
    }

    // Return allow or pending_approval based on conditions
    return {
      decision: requiresApproval ? 'pending_approval' : 'allow',
      riskLevel: requiresApproval ? 'high' : riskLevel,
      requiresApproval,
      reason,
      policyVersion,
      policyId,
    };
  }

  // No rules matched - use default
  return {
    decision: defaultDecision === 'allow' ? 'allow' : 'deny',
    riskLevel: defaultRiskLevel,
    requiresApproval: false,
    reason: 'No matching policy rule',
    policyVersion,
    policyId,
  };
}

/**
 * Clear the policy cache for an organization
 * Call this when a policy is updated
 */
export function clearPolicyCache(organizationId?: string): void {
  if (organizationId) {
    policyCache.delete(organizationId);
  } else {
    policyCache.clear();
  }
}

/**
 * Legacy function for backwards compatibility
 * This uses a hardcoded policy - use evaluatePolicyForOrg instead
 */
export function evaluatePolicy(request: PolicyEvaluationRequest & { agent_id: string; instance_id: string }): {
  decision: 'allow' | 'deny' | 'pending_approval';
  risk_level: RiskLevel;
  requires_approval: boolean;
  reason?: string;
  policy_version: string;
} {
  // Hardcoded policy for backwards compatibility
  const POLICY_VERSION = 'v0.1.0-legacy';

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

  for (const rule of policyRules) {
    const actionMatch = matchPattern(rule.action, request.action);
    const resourceMatch = !rule.resource_pattern || matchPattern(rule.resource_pattern, request.resource);

    if (!actionMatch || !resourceMatch) continue;

    const risk_level = rule.risk_level ?? 'low';
    let requires_approval = false;
    let reason: string | undefined;

    if (rule.conditions) {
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

  return {
    decision: 'deny',
    risk_level: 'high',
    requires_approval: false,
    reason: 'No matching policy rule',
    policy_version: POLICY_VERSION,
  };
}
