import { describe, it, expect, vi } from 'vitest';

// Mock supabase to avoid env var validation at import time
vi.mock('../lib/supabase.js', () => ({
  supabaseAdmin: {},
}));

import { evaluateRules, evaluatePolicy, matchPattern, DEFAULT_POLICY } from './policy.js';
import type { PolicyContent } from './policy.js';

// ---------------------------------------------------------------------------
// matchPattern
// ---------------------------------------------------------------------------

describe('matchPattern', () => {
  it('matches wildcard *', () => {
    expect(matchPattern('*', 'anything')).toBe(true);
  });

  it('matches exact string', () => {
    expect(matchPattern('update_deal', 'update_deal')).toBe(true);
    expect(matchPattern('update_deal', 'close_deal')).toBe(false);
  });

  it('matches resource pattern with trailing wildcard', () => {
    expect(matchPattern('crm:deal:*', 'crm:deal:123')).toBe(true);
    expect(matchPattern('crm:deal:*', 'crm:deal:abc')).toBe(true);
    expect(matchPattern('crm:deal:*', 'crm:ticket:123')).toBe(false);
  });

  it('matches pattern with middle wildcard', () => {
    expect(matchPattern('crm:*:123', 'crm:deal:123')).toBe(true);
    expect(matchPattern('crm:*:123', 'crm:ticket:123')).toBe(true);
    expect(matchPattern('crm:*:123', 'crm:deal:456')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// evaluateRules
// ---------------------------------------------------------------------------

describe('evaluateRules', () => {
  const VERSION = 'v1';
  const POLICY_ID = 'test-policy';

  // ---- Allow scenarios ----

  describe('allow scenarios', () => {
    it('allows action with explicit decision: allow', () => {
      const content: PolicyContent = {
        rules: [{ action: 'read_deal', decision: 'allow', risk_level: 'low' }],
      };
      const result = evaluateRules(content, { action: 'read_deal', resource: 'crm:deal:1', payload: {} }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
      expect(result.riskLevel).toBe('low');
      expect(result.requiresApproval).toBe(false);
    });

    it('allows action matching wildcard *', () => {
      const content: PolicyContent = {
        rules: [{ action: '*', decision: 'allow', risk_level: 'low' }],
      };
      const result = evaluateRules(content, { action: 'any_action', resource: 'any:resource', payload: {} }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
    });

    it('allows action matching resource pattern crm:deal:*', () => {
      const content: PolicyContent = {
        rules: [{ action: 'update_deal', resource_pattern: 'crm:deal:*', decision: 'allow', risk_level: 'medium' }],
      };
      const result = evaluateRules(content, { action: 'update_deal', resource: 'crm:deal:123', payload: {} }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
      expect(result.riskLevel).toBe('medium');
    });

    it('allows when amount change is under threshold', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          resource_pattern: 'crm:deal:*',
          conditions: { max_amount_change: 10000 },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: { amount: 5500, previous_amount: 5000 },
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
    });

    it('allows when rule has no conditions', () => {
      const content: PolicyContent = {
        rules: [{ action: 'update_deal' }],
      };
      const result = evaluateRules(content, { action: 'update_deal', resource: 'crm:deal:1', payload: {} }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
      expect(result.requiresApproval).toBe(false);
    });
  });

  // ---- Deny scenarios ----

  describe('deny scenarios', () => {
    it('denies with explicit decision: deny', () => {
      const content: PolicyContent = {
        rules: [{ action: 'delete_deal', decision: 'deny', risk_level: 'high' }],
      };
      const result = evaluateRules(content, { action: 'delete_deal', resource: 'crm:deal:1', payload: {} }, VERSION, POLICY_ID);
      expect(result.decision).toBe('deny');
      expect(result.riskLevel).toBe('high');
      expect(result.reason).toBe('Denied by policy rule');
    });

    it('denies when deny_fields matches payload field', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          resource_pattern: 'crm:deal:*',
          conditions: { deny_fields: ['owner_id', 'owner'] },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: { owner_id: 'new-owner' },
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('deny');
      expect(result.riskLevel).toBe('high');
      expect(result.reason).toContain('owner_id');
    });

    it('uses default deny when no rules match and default_decision is deny', () => {
      const content: PolicyContent = {
        rules: [{ action: 'specific_action', decision: 'allow' }],
        default_decision: 'deny',
        default_risk_level: 'high',
      };
      const result = evaluateRules(content, { action: 'other_action', resource: 'x', payload: {} }, VERSION, POLICY_ID);
      expect(result.decision).toBe('deny');
      expect(result.reason).toBe('No matching policy rule');
    });

    it('defaults to deny when no rules match and no default_decision set', () => {
      const content: PolicyContent = {
        rules: [{ action: 'specific_action', decision: 'allow' }],
      };
      const result = evaluateRules(content, { action: 'other_action', resource: 'x', payload: {} }, VERSION, POLICY_ID);
      expect(result.decision).toBe('deny');
    });
  });

  // ---- Pending approval scenarios ----

  describe('pending approval scenarios', () => {
    it('requires approval when amount change exceeds max_amount_change', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          resource_pattern: 'crm:deal:*',
          conditions: { max_amount_change: 10000 },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: { amount: 50000, previous_amount: 5000 },
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('pending_approval');
      expect(result.requiresApproval).toBe(true);
      expect(result.riskLevel).toBe('high');
      expect(result.reason).toContain('exceeds threshold');
    });

    it('requires approval when stage is in require_approval_if_stage', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          conditions: { require_approval_if_stage: ['closed_won', 'closed_lost'] },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: { stage: 'closed_won' },
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('pending_approval');
      expect(result.requiresApproval).toBe(true);
      expect(result.reason).toContain('closed_won');
    });

    it('requires approval when require_approval_always is true', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          conditions: { require_approval_always: true },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: {},
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('pending_approval');
      expect(result.requiresApproval).toBe(true);
      expect(result.reason).toBe('This action always requires approval');
    });

    it('combines multiple approval reasons with semicolon', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          conditions: {
            max_amount_change: 1000,
            require_approval_if_stage: ['closed_won'],
          },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: { amount: 50000, previous_amount: 5000, stage: 'closed_won' },
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('pending_approval');
      expect(result.reason).toContain(';');
      expect(result.reason).toContain('exceeds threshold');
      expect(result.reason).toContain('closed_won');
    });
  });

  // ---- Edge cases ----

  describe('edge cases', () => {
    it('does not trigger amount approval when payload has no amount fields', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          conditions: { max_amount_change: 10000 },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: { notes: 'hello' },
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
      expect(result.requiresApproval).toBe(false);
    });

    it('does not trigger amount approval when previous_amount is missing', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          conditions: { max_amount_change: 10000 },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: { amount: 99999 },
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
    });

    it('does not trigger stage approval when stage is missing', () => {
      const content: PolicyContent = {
        rules: [{
          action: 'update_deal',
          conditions: { require_approval_if_stage: ['closed_won'] },
        }],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: {},
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
    });

    it('evaluates rules in order — first match wins', () => {
      const content: PolicyContent = {
        rules: [
          { action: 'update_deal', decision: 'deny', risk_level: 'high' },
          { action: 'update_deal', decision: 'allow', risk_level: 'low' },
        ],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'crm:deal:1',
        payload: {},
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('deny');
    });

    it('DEFAULT_POLICY denies everything with high risk', () => {
      const result = evaluateRules(DEFAULT_POLICY, {
        action: 'anything',
        resource: 'any:resource',
        payload: {},
      }, 'default', 'none');
      expect(result.decision).toBe('deny');
      expect(result.riskLevel).toBe('high');
    });

    it('uses default_decision allow when no rules match', () => {
      const content: PolicyContent = {
        rules: [{ action: 'specific', decision: 'deny' }],
        default_decision: 'allow',
        default_risk_level: 'low',
      };
      const result = evaluateRules(content, {
        action: 'other',
        resource: 'x',
        payload: {},
      }, VERSION, POLICY_ID);
      expect(result.decision).toBe('allow');
      expect(result.riskLevel).toBe('low');
    });

    it('returns policyVersion and policyId in result', () => {
      const content: PolicyContent = {
        rules: [{ action: '*', decision: 'allow' }],
      };
      const result = evaluateRules(content, { action: 'x', resource: 'y', payload: {} }, 'v3', 'pid-123');
      expect(result.policyVersion).toBe('v3');
      expect(result.policyId).toBe('pid-123');
    });

    it('skips non-matching resource pattern', () => {
      const content: PolicyContent = {
        rules: [
          { action: 'update_deal', resource_pattern: 'crm:deal:*', decision: 'allow', risk_level: 'low' },
          { action: '*', decision: 'deny', risk_level: 'high' },
        ],
      };
      const result = evaluateRules(content, {
        action: 'update_deal',
        resource: 'ticket:INC-123',
        payload: {},
      }, VERSION, POLICY_ID);
      // Should skip first rule (resource mismatch) and hit the wildcard deny
      expect(result.decision).toBe('deny');
    });
  });
});

// ---------------------------------------------------------------------------
// evaluatePolicy (legacy wrapper)
// ---------------------------------------------------------------------------

describe('evaluatePolicy', () => {
  it('allows simple actions with low risk', () => {
    const result = evaluatePolicy({
      agent_id: 'agent-1',
      instance_id: 'inst-1',
      action: 'read_deal',
      resource: 'crm:deal:123',
      payload: {},
    });

    expect(result.decision).toBe('allow');
    expect(result.risk_level).toBe('low');
    expect(result.requires_approval).toBe(false);
  });

  it('denies update_deal when owner_id is in payload', () => {
    const result = evaluatePolicy({
      agent_id: 'agent-1',
      instance_id: 'inst-1',
      action: 'update_deal',
      resource: 'crm:deal:123',
      payload: { owner_id: 'new-owner' },
    });

    expect(result.decision).toBe('deny');
    expect(result.reason).toContain('owner_id');
  });

  it('requires approval for large amount changes', () => {
    const result = evaluatePolicy({
      agent_id: 'agent-1',
      instance_id: 'inst-1',
      action: 'update_deal',
      resource: 'crm:deal:123',
      payload: {
        previous_amount: 5000,
        amount: 50000,
      },
    });

    expect(result.decision).toBe('pending_approval');
    expect(result.requires_approval).toBe(true);
    expect(result.reason).toContain('exceeds threshold');
  });

  it('requires approval for sensitive stages', () => {
    const result = evaluatePolicy({
      agent_id: 'agent-1',
      instance_id: 'inst-1',
      action: 'update_deal',
      resource: 'crm:deal:123',
      payload: { stage: 'closed_won' },
    });

    expect(result.decision).toBe('pending_approval');
    expect(result.requires_approval).toBe(true);
    expect(result.reason).toContain('closed_won');
  });

  it('allows update_deal with small changes', () => {
    const result = evaluatePolicy({
      agent_id: 'agent-1',
      instance_id: 'inst-1',
      action: 'update_deal',
      resource: 'crm:deal:123',
      payload: {
        previous_amount: 5000,
        amount: 5500,
        notes: 'Updated notes',
      },
    });

    expect(result.decision).toBe('allow');
    expect(result.risk_level).toBe('medium');
  });
});
