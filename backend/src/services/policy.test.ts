import { describe, it, expect } from 'vitest';
import { evaluatePolicy } from './policy.js';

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
