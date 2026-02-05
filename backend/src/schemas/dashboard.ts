import { z } from 'zod';

// ============================================================================
// Common schemas
// ============================================================================

export const paginationSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
});

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});

// ============================================================================
// Agent schemas
// ============================================================================

export const createAgentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().max(1000).optional(),
});

export const updateAgentSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  is_active: z.boolean().optional(),
});

export const agentStatusSchema = z.object({
  is_active: z.boolean(),
});

export const rotateCredentialSchema = z.object({
  credential_name: z.string().min(1).max(100).default('default'),
  expires_in_days: z.coerce.number().min(1).max(365).optional(),
});

// ============================================================================
// Policy schemas
// ============================================================================

export const createPolicySchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().max(1000).optional(),
});

export const updatePolicySchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  is_active: z.boolean().optional(),
});

export const createPolicyVersionSchema = z.object({
  content: z.record(z.unknown()).refine(
    (val) => Object.keys(val).length > 0,
    'Policy content cannot be empty'
  ),
});

export const setActivePolicyVersionSchema = z.object({
  version_id: z.string().uuid('Invalid version ID'),
});

// ============================================================================
// Receipt schemas
// ============================================================================

export const listReceiptsQuerySchema = paginationSchema.extend({
  decision: z.enum(['allow', 'deny', 'pending_approval', 'error']).optional(),
  risk_level: z.enum(['low', 'medium', 'high']).optional(),
  agent_id: z.string().uuid().optional(),
  search: z.string().max(255).optional(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
});

// ============================================================================
// Connector schemas
// ============================================================================

export const createConnectorSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  type: z.string().min(1, 'Type is required').max(100),
  base_url: z.string().url('Invalid URL format').optional(),
  config: z.record(z.unknown()).default({}),
});

export const updateConnectorSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  base_url: z.string().url().nullable().optional(),
  config: z.record(z.unknown()).optional(),
  is_active: z.boolean().optional(),
});

export const upsertConnectorSecretSchema = z.object({
  key_name: z.string().min(1, 'Key name is required').max(100),
  secret_value: z.string().min(1, 'Secret value is required'),
});

// ============================================================================
// Type exports
// ============================================================================

export type CreateAgentInput = z.infer<typeof createAgentSchema>;
export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;
export type AgentStatusInput = z.infer<typeof agentStatusSchema>;
export type RotateCredentialInput = z.infer<typeof rotateCredentialSchema>;

export type CreatePolicyInput = z.infer<typeof createPolicySchema>;
export type UpdatePolicyInput = z.infer<typeof updatePolicySchema>;
export type CreatePolicyVersionInput = z.infer<typeof createPolicyVersionSchema>;
export type SetActivePolicyVersionInput = z.infer<typeof setActivePolicyVersionSchema>;

export type ListReceiptsQuery = z.infer<typeof listReceiptsQuerySchema>;

export type CreateConnectorInput = z.infer<typeof createConnectorSchema>;
export type UpdateConnectorInput = z.infer<typeof updateConnectorSchema>;
export type UpsertConnectorSecretInput = z.infer<typeof upsertConnectorSecretSchema>;
