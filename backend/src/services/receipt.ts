import crypto from 'node:crypto';
import { supabase } from '../lib/supabase.js';
import { config } from '../config.js';
import type { Receipt, Decision, RiskLevel } from '../types/index.js';

export function generateReceiptId(): string {
  return `rcpt_${crypto.randomUUID()}`;
}

export function hashPayload(payload: Record<string, unknown>): string {
  const canonical = JSON.stringify(payload, Object.keys(payload).sort());
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

export function signReceipt(data: Omit<Receipt, 'signature'>): string {
  const payload = JSON.stringify(data, Object.keys(data).sort());
  return crypto
    .createHmac('sha256', config.RECEIPT_SIGNING_SECRET)
    .update(payload)
    .digest('hex');
}

export function verifySignature(receipt: Receipt): boolean {
  const { signature, ...data } = receipt;
  const expectedSignature = signReceipt(data);
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

export interface CreateReceiptInput {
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

export async function createReceipt(input: CreateReceiptInput): Promise<Receipt> {
  const receipt_id = generateReceiptId();
  const timestamp = new Date().toISOString();
  const request_hash = hashPayload(input.payload);

  const receiptData: Omit<Receipt, 'signature'> = {
    receipt_id,
    timestamp,
    agent_id: input.agent_id,
    instance_id: input.instance_id,
    action: input.action,
    resource: input.resource,
    policy_version: input.policy_version,
    decision: input.decision,
    risk_level: input.risk_level,
    request_hash,
    response_hash: input.response_hash,
    approver: input.approver,
    payload: input.payload,
  };

  const signature = signReceipt(receiptData);
  const receipt: Receipt = { ...receiptData, signature };

  const { error } = await supabase.from('receipts').insert(receipt);
  if (error) {
    throw new Error(`Failed to store receipt: ${error.message}`);
  }

  return receipt;
}

export async function getReceipt(receipt_id: string): Promise<Receipt | null> {
  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .eq('receipt_id', receipt_id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Failed to fetch receipt: ${error.message}`);
  }

  return data as Receipt;
}
