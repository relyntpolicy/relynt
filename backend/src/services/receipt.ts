import crypto from 'node:crypto';
import { supabaseAdmin } from '../lib/supabase.js';
import { config } from '../config.js';
import type { Decision, RiskLevel } from '../types/index.js';

/**
 * Receipt data structure (matches database schema)
 */
export interface ReceiptData {
  id: string;
  organizationId: string;
  agentId: string;
  instanceId: string;
  action: string;
  resource: string;
  decision: Decision;
  riskLevel: RiskLevel;
  policyVersion: string;
  requestHash: string;
  responseHash?: string;
  approvalId?: string;
  approverId?: string;
  signature: string;
  idempotencyKey?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

/**
 * Input for creating a receipt
 */
export interface CreateReceiptInput {
  organizationId: string;
  agentId: string;
  instanceId: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  policyVersion: string;
  decision: Decision;
  riskLevel: RiskLevel;
  approvalId?: string;
  approverId?: string;
  idempotencyKey?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Generate a unique receipt ID
 */
export function generateReceiptId(): string {
  return crypto.randomUUID();
}

/**
 * Hash a payload for integrity verification
 */
export function hashPayload(payload: Record<string, unknown>): string {
  const canonical = JSON.stringify(payload, Object.keys(payload).sort());
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

/**
 * Sign receipt data for tamper detection
 */
export function signReceiptData(data: {
  id: string;
  organizationId: string;
  agentId: string;
  instanceId: string;
  action: string;
  resource: string;
  decision: Decision;
  riskLevel: RiskLevel;
  policyVersion: string;
  requestHash: string;
  createdAt: string;
}): string {
  const payload = JSON.stringify({
    id: data.id,
    organization_id: data.organizationId,
    agent_id: data.agentId,
    instance_id: data.instanceId,
    action: data.action,
    resource: data.resource,
    decision: data.decision,
    risk_level: data.riskLevel,
    policy_version: data.policyVersion,
    request_hash: data.requestHash,
    created_at: data.createdAt,
  });

  return crypto
    .createHmac('sha256', config.RECEIPT_SIGNING_SECRET)
    .update(payload)
    .digest('hex');
}

/**
 * Verify a receipt signature
 */
export function verifyReceiptSignature(receipt: ReceiptData): boolean {
  const expectedSignature = signReceiptData({
    id: receipt.id,
    organizationId: receipt.organizationId,
    agentId: receipt.agentId,
    instanceId: receipt.instanceId,
    action: receipt.action,
    resource: receipt.resource,
    decision: receipt.decision,
    riskLevel: receipt.riskLevel,
    policyVersion: receipt.policyVersion,
    requestHash: receipt.requestHash,
    createdAt: receipt.createdAt,
  });

  try {
    return crypto.timingSafeEqual(
      Buffer.from(receipt.signature),
      Buffer.from(expectedSignature)
    );
  } catch {
    return false;
  }
}

/**
 * Create a receipt in the database
 */
export async function createReceipt(input: CreateReceiptInput): Promise<ReceiptData> {
  const id = generateReceiptId();
  const createdAt = new Date().toISOString();
  const requestHash = hashPayload(input.payload);

  // Generate signature
  const signature = signReceiptData({
    id,
    organizationId: input.organizationId,
    agentId: input.agentId,
    instanceId: input.instanceId,
    action: input.action,
    resource: input.resource,
    decision: input.decision,
    riskLevel: input.riskLevel,
    policyVersion: input.policyVersion,
    requestHash,
    createdAt,
  });

  // Build metadata with payload
  const metadata = {
    ...input.metadata,
    payload: input.payload,
  };

  // approver_id is UUID (references auth.users); for demo/Slack use "demo:Name" or slack id - store null when not a valid UUID
  const isValidUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
  const approverIdForDb = input.approverId && isValidUuid(input.approverId) ? input.approverId : null;

  // Insert into database
  const { data, error } = await supabaseAdmin
    .from('receipts')
    .insert({
      id,
      organization_id: input.organizationId,
      agent_id: input.agentId,
      instance_id: input.instanceId,
      action: input.action,
      resource: input.resource,
      decision: input.decision,
      risk_level: input.riskLevel,
      policy_version: input.policyVersion,
      request_hash: requestHash,
      approval_id: input.approvalId,
      approver_id: approverIdForDb,
      signature,
      idempotency_key: input.idempotencyKey,
      metadata,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Failed to create receipt: ${error.message}`);
  }

  return {
    id: data.id,
    organizationId: data.organization_id,
    agentId: data.agent_id,
    instanceId: data.instance_id,
    action: data.action,
    resource: data.resource,
    decision: data.decision as Decision,
    riskLevel: data.risk_level as RiskLevel,
    policyVersion: data.policy_version,
    requestHash: data.request_hash,
    responseHash: data.response_hash ?? undefined,
    approvalId: data.approval_id ?? undefined,
    approverId: data.approver_id ?? undefined,
    signature: data.signature,
    idempotencyKey: data.idempotency_key ?? undefined,
    metadata: data.metadata as Record<string, unknown> | undefined,
    createdAt: data.created_at,
  };
}

/**
 * Get a receipt by ID
 */
export async function getReceiptById(receiptId: string): Promise<ReceiptData | null> {
  const { data, error } = await supabaseAdmin
    .from('receipts')
    .select('*')
    .eq('id', receiptId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Failed to fetch receipt: ${error.message}`);
  }

  return {
    id: data.id,
    organizationId: data.organization_id,
    agentId: data.agent_id,
    instanceId: data.instance_id,
    action: data.action,
    resource: data.resource,
    decision: data.decision as Decision,
    riskLevel: data.risk_level as RiskLevel,
    policyVersion: data.policy_version,
    requestHash: data.request_hash,
    responseHash: data.response_hash ?? undefined,
    approvalId: data.approval_id ?? undefined,
    approverId: data.approver_id ?? undefined,
    signature: data.signature,
    idempotencyKey: data.idempotency_key ?? undefined,
    metadata: data.metadata as Record<string, unknown> | undefined,
    createdAt: data.created_at,
  };
}

/**
 * Find existing receipt by idempotency key
 */
export async function findReceiptByIdempotencyKey(
  organizationId: string,
  idempotencyKey: string
): Promise<ReceiptData | null> {
  const { data, error } = await supabaseAdmin
    .from('receipts')
    .select('*')
    .eq('organization_id', organizationId)
    .eq('idempotency_key', idempotencyKey)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Failed to fetch receipt: ${error.message}`);
  }

  return {
    id: data.id,
    organizationId: data.organization_id,
    agentId: data.agent_id,
    instanceId: data.instance_id,
    action: data.action,
    resource: data.resource,
    decision: data.decision as Decision,
    riskLevel: data.risk_level as RiskLevel,
    policyVersion: data.policy_version,
    requestHash: data.request_hash,
    responseHash: data.response_hash ?? undefined,
    approvalId: data.approval_id ?? undefined,
    approverId: data.approver_id ?? undefined,
    signature: data.signature,
    idempotencyKey: data.idempotency_key ?? undefined,
    metadata: data.metadata as Record<string, unknown> | undefined,
    createdAt: data.created_at,
  };
}

/**
 * Update receipt with response hash (for connector execution results)
 * Note: Receipts are append-only by design. This updates metadata only,
 * not the core receipt data or signature.
 */
export async function updateReceiptWithResponse(
  receiptId: string,
  responseHash: string,
  additionalMetadata?: Record<string, unknown>
): Promise<void> {
  // Get existing receipt
  const { data: existing, error: fetchError } = await supabaseAdmin
    .from('receipts')
    .select('metadata')
    .eq('id', receiptId)
    .single();

  if (fetchError) {
    throw new Error(`Failed to fetch receipt: ${fetchError.message}`);
  }

  // Merge metadata
  const existingMetadata = (existing?.metadata as Record<string, unknown>) ?? {};
  const updatedMetadata = {
    ...existingMetadata,
    ...additionalMetadata,
    responseHash,
    responseRecordedAt: new Date().toISOString(),
  };

  // Update the receipt
  const { error: updateError } = await supabaseAdmin
    .from('receipts')
    .update({
      response_hash: responseHash,
      metadata: updatedMetadata,
    })
    .eq('id', receiptId);

  if (updateError) {
    throw new Error(`Failed to update receipt: ${updateError.message}`);
  }
}

// ============================================================================
// Legacy exports for backwards compatibility
// ============================================================================

export interface Receipt {
  receipt_id: string;
  timestamp: string;
  agent_id: string;
  instance_id: string;
  action: string;
  resource: string;
  policy_version: string;
  decision: Decision;
  risk_level: RiskLevel;
  request_hash: string;
  response_hash?: string;
  approver?: string;
  signature: string;
  payload: Record<string, unknown>;
}

export interface LegacyCreateReceiptInput {
  agent_id: string;
  instance_id: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  policy_version: string;
  decision: Decision;
  risk_level: RiskLevel;
  response_hash?: string;
  approver?: string;
}

/**
 * @deprecated Use createReceipt instead
 */
export function signReceipt(data: Omit<Receipt, 'signature'>): string {
  const payload = JSON.stringify(data, Object.keys(data).sort());
  return crypto
    .createHmac('sha256', config.RECEIPT_SIGNING_SECRET)
    .update(payload)
    .digest('hex');
}

/**
 * @deprecated Use verifyReceiptSignature instead
 */
export function verifySignature(receipt: Receipt): boolean {
  const { signature, ...data } = receipt;
  const expectedSignature = signReceipt(data);
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch {
    return false;
  }
}

/**
 * @deprecated Use getReceiptById instead
 */
export async function getReceipt(receipt_id: string): Promise<Receipt | null> {
  const { data, error } = await supabaseAdmin
    .from('receipts')
    .select('*')
    .eq('id', receipt_id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Failed to fetch receipt: ${error.message}`);
  }

  const metadata = data.metadata as Record<string, unknown> | null;

  return {
    receipt_id: data.id,
    timestamp: data.created_at,
    agent_id: data.agent_id,
    instance_id: data.instance_id,
    action: data.action,
    resource: data.resource,
    policy_version: data.policy_version,
    decision: data.decision as Decision,
    risk_level: data.risk_level as RiskLevel,
    request_hash: data.request_hash,
    response_hash: data.response_hash ?? undefined,
    approver: data.approver_id ?? undefined,
    signature: data.signature,
    payload: (metadata?.payload as Record<string, unknown>) ?? {},
  };
}
