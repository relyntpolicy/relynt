import { supabaseAdmin } from '../lib/supabase.js';

/**
 * Agent credential format:
 * Authorization: Bearer <agent_id>:<secret>
 *
 * Where:
 * - agent_id: UUID of the agent
 * - secret: The plaintext secret issued during credential rotation
 *
 * Example:
 * Authorization: Bearer 123e4567-e89b-12d3-a456-426614174000:sk_live_abc123xyz
 */

export interface AgentAuthResult {
  agentId: string;
  organizationId: string;
  agentName: string;
  credentialId: string;
}

export interface AgentAuthError {
  code: 'MISSING_AUTH' | 'INVALID_FORMAT' | 'INVALID_CREDENTIAL' | 'AGENT_INACTIVE' | 'CREDENTIAL_EXPIRED' | 'CREDENTIAL_REVOKED';
  message: string;
  /** Set when code is INVALID_CREDENTIAL for debugging */
  agentId?: string;
}

/**
 * Parse the Authorization header and extract agent_id and secret
 */
function parseAuthHeader(authHeader: string | undefined): { agentId: string; secret: string } | null {
  if (!authHeader) return null;

  // Expect: Bearer <agent_id>:<secret>
  if (!authHeader.startsWith('Bearer ')) return null;

  const token = authHeader.slice(7);
  const colonIndex = token.indexOf(':');
  if (colonIndex === -1) return null;

  const agentId = token.slice(0, colonIndex);
  const secret = token.slice(colonIndex + 1);

  // Validate agent_id is UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(agentId)) return null;

  if (!secret || secret.length < 10) return null;

  return { agentId, secret };
}

/**
 * Authenticate agent credentials
 *
 * This function:
 * 1. Parses the Authorization header
 * 2. Validates the credential against hashed values in database
 * 3. Ensures credential is not revoked/expired
 * 4. Updates last_used_at timestamp
 * 5. Returns agent and organization info
 */
export async function authenticateAgent(
  authHeader: string | undefined
): Promise<{ success: true; data: AgentAuthResult } | { success: false; error: AgentAuthError }> {
  // Parse Authorization header
  const parsed = parseAuthHeader(authHeader);
  if (!parsed) {
    if (!authHeader) {
      return {
        success: false,
        error: {
          code: 'MISSING_AUTH',
          message: 'Authorization header required. Format: Bearer <agent_id>:<secret>',
        },
      };
    }
    return {
      success: false,
      error: {
        code: 'INVALID_FORMAT',
        message: 'Invalid Authorization format. Expected: Bearer <agent_id>:<secret>',
      },
    };
  }

  const { agentId, secret } = parsed;

  // Verify agent exists and is active
  const { data: agent, error: agentError } = await supabaseAdmin
    .from('agents')
    .select('id, organization_id, name, is_active')
    .eq('id', agentId)
    .single();

  if (agentError || !agent) {
    return {
      success: false,
      error: {
        code: 'INVALID_CREDENTIAL',
        message: 'Invalid agent credentials',
        agentId,
      },
    };
  }

  if (!agent.is_active) {
    return {
      success: false,
      error: {
        code: 'AGENT_INACTIVE',
        message: 'Agent is disabled',
      },
    };
  }

  // Verify credential using database function
  // The verify_agent_credential function:
  // 1. Finds active, non-revoked, non-expired credential for agent
  // 2. Verifies the secret against the hash
  // 3. Updates last_used_at
  // 4. Returns agent_id if valid, null otherwise
  const { data: verifyResult, error: verifyError } = await supabaseAdmin.rpc(
    'verify_agent_credential',
    {
      p_agent_id: agentId,
      p_secret: secret,
    }
  );

  if (verifyError) {
    console.error('[agent-auth] verify_agent_credential RPC error:', verifyError);
    return {
      success: false,
      error: {
        code: 'INVALID_CREDENTIAL',
        message: 'Credential verification failed',
        agentId,
      },
    };
  }

  if (!verifyResult) {
    console.error('[agent-auth] verify_agent_credential returned null for agent_id:', agentId, '(no active credential or secret mismatch)');
    // Check if credential exists but is expired or revoked for better error message
    const { data: credential } = await supabaseAdmin
      .from('agent_credentials')
      .select('id, is_active, expires_at, revoked_at')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (credential) {
      if (credential.revoked_at) {
        return {
          success: false,
          error: {
            code: 'CREDENTIAL_REVOKED',
            message: 'Agent credential has been revoked',
          },
        };
      }
      if (credential.expires_at && new Date(credential.expires_at) < new Date()) {
        return {
          success: false,
          error: {
            code: 'CREDENTIAL_EXPIRED',
            message: 'Agent credential has expired',
          },
        };
      }
    }

    return {
      success: false,
      error: {
        code: 'INVALID_CREDENTIAL',
        message: 'Invalid agent credentials',
        agentId,
      },
    };
  }

  // Get credential ID for logging
  const { data: credentialInfo } = await supabaseAdmin
    .from('agent_credentials')
    .select('id')
    .eq('agent_id', agentId)
    .eq('is_active', true)
    .is('revoked_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  return {
    success: true,
    data: {
      agentId: agent.id,
      organizationId: agent.organization_id,
      agentName: agent.name,
      credentialId: credentialInfo?.id ?? 'unknown',
    },
  };
}

/**
 * Get agent info by ID (without authentication)
 * Used internally when agent is already authenticated
 */
export async function getAgentInfo(agentId: string): Promise<{
  id: string;
  organizationId: string;
  name: string;
  isActive: boolean;
} | null> {
  const { data, error } = await supabaseAdmin
    .from('agents')
    .select('id, organization_id, name, is_active')
    .eq('id', agentId)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    organizationId: data.organization_id,
    name: data.name,
    isActive: data.is_active,
  };
}
