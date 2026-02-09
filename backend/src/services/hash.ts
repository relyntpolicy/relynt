import crypto from 'node:crypto';

/**
 * Hash a payload for integrity verification.
 * Uses SHA-256 over canonical JSON (sorted keys) for deterministic output.
 */
export function hashPayload(payload: Record<string, unknown>): string {
  const canonical = JSON.stringify(payload, Object.keys(payload).sort());
  return crypto.createHash('sha256').update(canonical).digest('hex');
}
