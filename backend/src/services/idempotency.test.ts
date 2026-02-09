import { describe, it, expect } from 'vitest';
import { hashPayload } from './hash.js';

describe('idempotency: hashPayload', () => {
  it('produces deterministic hashes for the same payload', () => {
    const payload = { amount: 52000, previous_amount: 50000 };
    const hash1 = hashPayload(payload);
    const hash2 = hashPayload(payload);
    expect(hash1).toBe(hash2);
  });

  it('produces the same hash regardless of key order', () => {
    const payload1 = { amount: 52000, previous_amount: 50000 };
    const payload2 = { previous_amount: 50000, amount: 52000 };
    expect(hashPayload(payload1)).toBe(hashPayload(payload2));
  });

  it('produces different hashes for different payloads', () => {
    const payload1 = { amount: 52000, previous_amount: 50000 };
    const payload2 = { amount: 99000, previous_amount: 50000 };
    expect(hashPayload(payload1)).not.toBe(hashPayload(payload2));
  });

  it('produces different hashes when a field is added', () => {
    const payload1 = { amount: 52000 };
    const payload2 = { amount: 52000, extra: true };
    expect(hashPayload(payload1)).not.toBe(hashPayload(payload2));
  });

  it('produces different hashes when a field is removed', () => {
    const payload1 = { amount: 52000, note: 'test' };
    const payload2 = { amount: 52000 };
    expect(hashPayload(payload1)).not.toBe(hashPayload(payload2));
  });

  it('hashes empty payloads consistently', () => {
    expect(hashPayload({})).toBe(hashPayload({}));
  });

  it('returns a 64-char hex string (SHA-256)', () => {
    const hash = hashPayload({ foo: 'bar' });
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});

describe('idempotency: request hash comparison logic', () => {
  // These tests verify the comparison logic used in the gateway
  // without requiring database access.

  it('same key + same payload hash → should return cached (match)', () => {
    const payload = { action: 'update_deal', amount: 52000 };
    const originalHash = hashPayload(payload);
    const retryHash = hashPayload(payload);
    expect(originalHash).toBe(retryHash);
    // In the gateway, this means: return cached response
  });

  it('same key + different payload hash → should reject (conflict)', () => {
    const originalPayload = { action: 'update_deal', amount: 52000 };
    const differentPayload = { action: 'update_deal', amount: 99000 };
    const originalHash = hashPayload(originalPayload);
    const differentHash = hashPayload(differentPayload);
    expect(originalHash).not.toBe(differentHash);
    // In the gateway, this means: return 409 IDEMPOTENCY_CONFLICT
  });

  it('same key + structurally identical payload → match despite reconstruction', () => {
    // Simulates a retry where the payload is reconstructed from scratch
    const original = { resource: 'crm:deal:123', amount: 52000, stage: 'negotiation' };
    const reconstructed = { stage: 'negotiation', amount: 52000, resource: 'crm:deal:123' };
    expect(hashPayload(original)).toBe(hashPayload(reconstructed));
  });

  it('payloads with nested objects are hashed deterministically', () => {
    const payload = { metadata: { source: 'agent', version: 2 }, amount: 100 };
    const hash1 = hashPayload(payload);
    const hash2 = hashPayload(payload);
    expect(hash1).toBe(hash2);
  });
});
