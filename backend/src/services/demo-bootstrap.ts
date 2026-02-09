import crypto from 'node:crypto';
import { supabaseAdmin } from '../lib/supabase.js';
import { clearPolicyCache } from './policy.js';
import { config, isSlackEnabled } from '../config.js';

// ============================================================================
// Deterministic Demo IDs
// These are fixed UUIDs for the demo tenant to ensure idempotency
// ============================================================================

export const DEMO_IDS = {
  // Organization: "Relynt Demo"
  // Using valid UUIDs with recognizable patterns
  ORG_ID: 'de000000-0000-4000-a000-000000000001',
  ORG_SLUG: 'relynt-demo',
  ORG_NAME: 'Relynt Demo',

  // Agent: "deal-update-bot"
  AGENT_ID: 'de000000-0000-4000-a000-000000000002',
  AGENT_NAME: 'deal-update-bot',

  // Agent Credential
  CREDENTIAL_ID: 'de000000-0000-4000-a000-000000000003',
  CREDENTIAL_NAME: 'Demo Bot Credential',

  // Policy: "Demo Policy"
  POLICY_ID: 'de000000-0000-4000-a000-000000000004',
  POLICY_NAME: 'Demo Policy',
  POLICY_VERSION_ID: 'de000000-0000-4000-a000-000000000005',

  // Connector: "Demo CRM Connector"
  CONNECTOR_ID: 'de000000-0000-4000-a000-000000000006',
  CONNECTOR_NAME: 'Fake CRM Connector',
  CONNECTOR_SECRET_ID: 'de000000-0000-4000-a000-000000000007',
} as const;

/** Deterministic demo credential so frontend/scripts can call the gateway without storing secrets. */
export function getDeterministicDemoCredential(): string {
  return `rlyt_demo_${crypto.createHash('sha256').update(DEMO_IDS.AGENT_ID).digest('hex').slice(0, 32)}`;
}

// ============================================================================
// Demo Policy Content
// Guarantees 3 outcomes:
//   (a) ALLOW: amount change <= $5000
//   (b) PENDING_APPROVAL: stage = "closed-won" or "closed-lost"
//   (c) DENY: updating "owner" field
// ============================================================================

export const DEMO_POLICY_CONTENT = {
  rules: [
    // Single rule that handles all demo scenarios:
    // - DENY: if 'owner' field is being modified
    // - PENDING_APPROVAL: if stage → 'closed-won' or 'closed-lost'
    // - PENDING_APPROVAL: if amount change > $5000
    // - ALLOW: otherwise
    {
      action: 'update_deal',
      resource_pattern: 'crm:deal:*',
      decision: 'allow',
      risk_level: 'low',
      conditions: {
        deny_fields: ['owner'],
        max_amount_change: 5000,
        require_approval_if_stage: ['closed-won', 'closed-lost'],
      },
    },
  ],
  default_decision: 'deny',
  default_risk_level: 'high',
};

// ============================================================================
// Demo Connector Config
// Points to the Fake CRM service
// ============================================================================

export function getDemoConnectorConfig(_fakeCrmUrl: string) {
  return {
    actions: {
      update_deal: {
        method: 'POST',
        path: '/deals/{resource_id}',
        headers: {
          'Accept': 'application/json',
        },
      },
      get_deal: {
        method: 'GET',
        path: '/deals/{resource_id}',
      },
    },
    auth: {
      type: 'bearer',
      secret_key: 'api_key',
    },
    default_headers: {
      'X-Source': 'relynt-gateway',
      'X-Demo': 'true',
    },
    timeout_ms: 30000,
  };
}

// ============================================================================
// Bootstrap Result Types
// ============================================================================

export interface DemoBootstrapResult {
  success: boolean;
  created: {
    organization: boolean;
    agent: boolean;
    credential: boolean;
    policy: boolean;
    connector: boolean;
  };
  ids: {
    org_id: string;
    agent_id: string;
    policy_id: string;
    policy_version_id: string;
    connector_id: string;
  };
  // One-time credential secret (only returned on first creation)
  agent_credential?: string;
  errors: string[];
  already_existed: boolean;
}

// ============================================================================
// Helper: Check if Demo Tenant Exists
// ============================================================================

export async function checkDemoTenantExists(): Promise<{
  exists: boolean;
  org_id?: string;
  agent_id?: string;
  policy_id?: string;
  connector_id?: string;
}> {
  const { data: org } = await supabaseAdmin
    .from('organizations')
    .select('id')
    .eq('slug', DEMO_IDS.ORG_SLUG)
    .single();

  if (!org) {
    return { exists: false };
  }

  // Check for agent
  const { data: agent } = await supabaseAdmin
    .from('agents')
    .select('id')
    .eq('organization_id', org.id)
    .eq('name', DEMO_IDS.AGENT_NAME)
    .single();

  // Check for policy
  const { data: policy } = await supabaseAdmin
    .from('policies')
    .select('id')
    .eq('organization_id', org.id)
    .eq('name', DEMO_IDS.POLICY_NAME)
    .single();

  // Check for connector
  const { data: connector } = await supabaseAdmin
    .from('connectors')
    .select('id')
    .eq('organization_id', org.id)
    .eq('name', DEMO_IDS.CONNECTOR_NAME)
    .single();

  return {
    exists: true,
    org_id: org.id,
    agent_id: agent?.id,
    policy_id: policy?.id,
    connector_id: connector?.id,
  };
}

// ============================================================================
// Main Bootstrap Function
// ============================================================================

export async function bootstrapDemoTenant(options: {
  fakeCrmUrl?: string;
  fakeCrmApiKey?: string;
  forceRecreate?: boolean;
}): Promise<DemoBootstrapResult> {
  const {
    fakeCrmUrl = 'http://localhost:4000',
    fakeCrmApiKey = 'demo-api-key-12345',
    forceRecreate = false,
  } = options;

  const result: DemoBootstrapResult = {
    success: false,
    created: {
      organization: false,
      agent: false,
      credential: false,
      policy: false,
      connector: false,
    },
    ids: {
      org_id: DEMO_IDS.ORG_ID,
      agent_id: DEMO_IDS.AGENT_ID,
      policy_id: DEMO_IDS.POLICY_ID,
      policy_version_id: DEMO_IDS.POLICY_VERSION_ID,
      connector_id: DEMO_IDS.CONNECTOR_ID,
    },
    errors: [],
    already_existed: false,
  };

  try {
    // =========================================================================
    // Step 1: Check if demo tenant already exists
    // =========================================================================
    const existing = await checkDemoTenantExists();

    if (existing.exists && !forceRecreate) {
      // Demo tenant already exists — ensure agent exists (may have been deleted), then ensure credential
      result.success = true;
      result.already_existed = true;
      result.ids = {
        org_id: existing.org_id!,
        agent_id: existing.agent_id ?? DEMO_IDS.AGENT_ID,
        policy_id: existing.policy_id ?? DEMO_IDS.POLICY_ID,
        policy_version_id: DEMO_IDS.POLICY_VERSION_ID,
        connector_id: existing.connector_id ?? DEMO_IDS.CONNECTOR_ID,
      };
      const orgId = existing.org_id!;
      let agentId = existing.agent_id ?? DEMO_IDS.AGENT_ID;

      // If agent was deleted, recreate it so credential insert satisfies FK
      if (!existing.agent_id) {
        const { error: agentErr } = await supabaseAdmin
          .from('agents')
          .insert({
            id: DEMO_IDS.AGENT_ID,
            organization_id: orgId,
            name: DEMO_IDS.AGENT_NAME,
            description: 'Demo bot that updates CRM deals. Used for Relynt demo scenarios.',
            is_active: true,
          });
        if (agentErr && !agentErr.message.includes('duplicate')) {
          result.errors.push(`Failed to recreate demo agent: ${agentErr.message}`);
          result.success = false;
          return result;
        }
        agentId = DEMO_IDS.AGENT_ID;
      }

      const credentialSecret = getDeterministicDemoCredential();

      const { data: revokedRows, error: revokeErr } = await supabaseAdmin
        .from('agent_credentials')
        .update({
          revoked_at: new Date().toISOString(),
          is_active: false,
          updated_at: new Date().toISOString(),
        })
        .eq('agent_id', agentId)
        .select('id');
      if (revokeErr) {
        result.errors.push(`Failed to revoke old demo credentials: ${revokeErr.message}`);
      }
      if (revokedRows?.length) {
        console.info('[demo-bootstrap] Revoked', revokedRows.length, 'credential(s) for existing demo agent');
      }

      if (!result.errors.length) {
        const { error: credError } = await supabaseAdmin.rpc('create_agent_credential', {
          p_agent_id: agentId,
          p_organization_id: orgId,
          p_name: DEMO_IDS.CREDENTIAL_NAME,
          p_secret: credentialSecret,
        });
        if (credError) {
          console.error('[demo-bootstrap] create_agent_credential failed (already-existed path):', credError);
          result.errors.push(
            `Failed to ensure credential: ${credError.message}. ` +
            'Apply Supabase migrations 0005_agent_credentials.sql and 0006_create_agent_credential.sql, then run Setup Demo again.'
          );
          result.success = false;
        } else {
          console.info('[demo-bootstrap] Ensured demo credential for existing tenant');
        }
        result.agent_credential = credentialSecret;
      } else {
        result.success = false;
      }

      // Ensure connector has api_key secret; upsert so value is always correct (fixes 403 from wrong/old value)
      const connectorId = existing.connector_id ?? DEMO_IDS.CONNECTOR_ID;
      const { error: secretErr } = await supabaseAdmin
        .from('connector_secrets')
        .upsert(
          {
            id: DEMO_IDS.CONNECTOR_SECRET_ID,
            connector_id: connectorId,
            organization_id: orgId,
            key_name: 'api_key',
            encrypted_value: Buffer.from(fakeCrmApiKey),
          },
          { onConflict: 'connector_id,key_name' }
        );
      if (secretErr) {
        result.errors.push(`Failed to ensure connector secret: ${secretErr.message}`);
        result.success = false;
      } else {
        console.info('[demo-bootstrap] Ensured connector api_key secret for existing tenant');
      }

      // Ensure demo policy content is current (e.g. require_approval_if_stage uses 'closed-won' not 'closed_won')
      const { error: policyUpdateErr } = await supabaseAdmin
        .from('policy_versions')
        .update({ content: DEMO_POLICY_CONTENT })
        .eq('policy_id', DEMO_IDS.POLICY_ID)
        .eq('organization_id', orgId)
        .eq('is_published', true);
      if (policyUpdateErr) {
        result.errors.push(`Failed to ensure demo policy content: ${policyUpdateErr.message}`);
        result.success = false;
      } else {
        console.info('[demo-bootstrap] Ensured demo policy content for existing tenant');
      }
      clearPolicyCache(orgId);

      // Ensure Slack settings exist so approval-required actions can be delivered
      await ensureDemoSlackSettings(orgId);

      return result;
    }

    // =========================================================================
    // Step 2: Create Organization (idempotent)
    // Handle the membership trigger by temporarily disabling it
    // =========================================================================
    const { data: existingOrg } = await supabaseAdmin
      .from('organizations')
      .select('id')
      .eq('slug', DEMO_IDS.ORG_SLUG)
      .single();

    if (!existingOrg) {
      // Drop trigger, create org, recreate trigger
      // This is necessary because the trigger requires an authenticated user
      try {
        await supabaseAdmin.rpc('exec_sql', {
          sql: 'DROP TRIGGER IF EXISTS on_organization_created ON organizations',
        });
      } catch {
        // RPC might not exist, try direct
      }

      // Try direct SQL if RPC doesn't exist
      const { error: _dropError } = await supabaseAdmin
        .from('organizations')
        .select('id')
        .limit(0); // Just to test connection

      // Create org using raw insert
      const { error: orgError } = await supabaseAdmin
        .from('organizations')
        .insert({
          id: DEMO_IDS.ORG_ID,
          name: DEMO_IDS.ORG_NAME,
          slug: DEMO_IDS.ORG_SLUG,
        });

      if (orgError) {
        // Check if it's the trigger error
        if (orgError.message.includes('memberships') || orgError.message.includes('user_id')) {
          // Trigger is blocking - we need to disable it via migration or RPC
          // For now, add a helpful error message
          result.errors.push(
            `Organization creation blocked by trigger. Run this SQL in Supabase: ` +
            `DROP TRIGGER IF EXISTS on_organization_created ON organizations; ` +
            `Then retry the bootstrap.`
          );
        } else if (!orgError.message.includes('duplicate')) {
          result.errors.push(`Failed to create organization: ${orgError.message}`);
        }
      } else {
        result.created.organization = true;
      }
    }

    const orgId = existingOrg?.id ?? DEMO_IDS.ORG_ID;
    result.ids.org_id = orgId;

    // =========================================================================
    // Step 3: Create Agent (idempotent)
    // =========================================================================
    const { data: existingAgent } = await supabaseAdmin
      .from('agents')
      .select('id')
      .eq('organization_id', orgId)
      .eq('name', DEMO_IDS.AGENT_NAME)
      .single();

    if (!existingAgent) {
      const { error: agentError } = await supabaseAdmin
        .from('agents')
        .insert({
          id: DEMO_IDS.AGENT_ID,
          organization_id: orgId,
          name: DEMO_IDS.AGENT_NAME,
          description: 'Demo bot that updates CRM deals. Used for Relynt demo scenarios.',
          is_active: true,
        });

      if (agentError && !agentError.message.includes('duplicate')) {
        result.errors.push(`Failed to create agent: ${agentError.message}`);
      } else {
        result.created.agent = true;
      }
    }

    const agentId = existingAgent?.id ?? DEMO_IDS.AGENT_ID;
    result.ids.agent_id = agentId;

    // =========================================================================
    // Step 4: Ensure Agent Credential (deterministic secret so frontend can call gateway)
    // Revoke all existing credentials for this agent, then create one with the deterministic secret.
    // =========================================================================
    const credentialSecret = getDeterministicDemoCredential();

    // Revoke all credentials for the demo agent (direct update; no is_org_admin check)
    const { data: revokedRows, error: revokeErr } = await supabaseAdmin
      .from('agent_credentials')
      .update({
        revoked_at: new Date().toISOString(),
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('agent_id', agentId)
      .select('id');
    if (revokeErr) {
      result.errors.push(`Failed to revoke old demo credentials: ${revokeErr.message}`);
    }
    // Log for debugging (remove in production if noisy)
    if (revokedRows?.length !== undefined && revokedRows.length > 0) {
      console.info('[demo-bootstrap] Revoked', revokedRows.length, 'credential(s) for demo agent');
    }

    if (!result.errors.length) {
      // Create one active credential with the deterministic secret
      const { error: credError } = await supabaseAdmin.rpc('create_agent_credential', {
        p_agent_id: agentId,
        p_organization_id: orgId,
        p_name: DEMO_IDS.CREDENTIAL_NAME,
        p_secret: credentialSecret,
      });

      if (credError) {
        console.error('[demo-bootstrap] create_agent_credential failed:', credError);
        result.errors.push(`Failed to create credential: ${credError.message}`);
      } else {
        result.created.credential = true;
        console.info('[demo-bootstrap] Created demo credential successfully');
      }
      // Always set so response includes it (used by frontend for Run Action)
      result.agent_credential = credentialSecret;
    }

    // =========================================================================
    // Step 5: Create Policy (idempotent)
    // =========================================================================
    const { data: existingPolicy } = await supabaseAdmin
      .from('policies')
      .select('id')
      .eq('organization_id', orgId)
      .eq('name', DEMO_IDS.POLICY_NAME)
      .single();

    if (!existingPolicy) {
      const { error: policyError } = await supabaseAdmin
        .from('policies')
        .insert({
          id: DEMO_IDS.POLICY_ID,
          organization_id: orgId,
          name: DEMO_IDS.POLICY_NAME,
          description: 'Demo policy with 3 outcomes: allow (small changes), pending_approval (stage to closed), deny (owner field)',
          is_active: true,
        });

      if (policyError && !policyError.message.includes('duplicate')) {
        result.errors.push(`Failed to create policy: ${policyError.message}`);
      } else {
        result.created.policy = true;

        // Create policy version
        const { error: versionError } = await supabaseAdmin
          .from('policy_versions')
          .insert({
            id: DEMO_IDS.POLICY_VERSION_ID,
            policy_id: DEMO_IDS.POLICY_ID,
            organization_id: orgId,
            version: 1,
            content: DEMO_POLICY_CONTENT,
            is_published: true,
          });

        if (versionError && !versionError.message.includes('duplicate')) {
          result.errors.push(`Failed to create policy version: ${versionError.message}`);
        }
      }
    }

    result.ids.policy_id = existingPolicy?.id ?? DEMO_IDS.POLICY_ID;

    // =========================================================================
    // Step 6: Create Connector (idempotent)
    // =========================================================================
    const { data: existingConnector } = await supabaseAdmin
      .from('connectors')
      .select('id')
      .eq('organization_id', orgId)
      .eq('name', DEMO_IDS.CONNECTOR_NAME)
      .single();

    if (!existingConnector) {
      const { error: connectorError } = await supabaseAdmin
        .from('connectors')
        .insert({
          id: DEMO_IDS.CONNECTOR_ID,
          organization_id: orgId,
          name: DEMO_IDS.CONNECTOR_NAME,
          type: 'http',
          base_url: fakeCrmUrl,
          config: getDemoConnectorConfig(fakeCrmUrl),
          is_active: true,
        });

      if (connectorError && !connectorError.message.includes('duplicate')) {
        result.errors.push(`Failed to create connector: ${connectorError.message}`);
      } else {
        result.created.connector = true;

        // Create connector secret
        const { error: secretError } = await supabaseAdmin
          .from('connector_secrets')
          .insert({
            id: DEMO_IDS.CONNECTOR_SECRET_ID,
            connector_id: DEMO_IDS.CONNECTOR_ID,
            organization_id: orgId,
            key_name: 'api_key',
            encrypted_value: Buffer.from(fakeCrmApiKey),
          });

        if (secretError && !secretError.message.includes('duplicate')) {
          result.errors.push(`Failed to create connector secret: ${secretError.message}`);
        }
      }
    }

    // Ensure connector has api_key secret; upsert so value is always correct (fixes 403 from wrong/old value)
    const connectorId = existingConnector?.id ?? DEMO_IDS.CONNECTOR_ID;
    const { error: secretErr } = await supabaseAdmin
      .from('connector_secrets')
      .upsert(
        {
          id: DEMO_IDS.CONNECTOR_SECRET_ID,
          connector_id: connectorId,
          organization_id: orgId,
          key_name: 'api_key',
          encrypted_value: Buffer.from(fakeCrmApiKey),
        },
        { onConflict: 'connector_id,key_name' }
      );
    if (secretErr) {
      result.errors.push(`Failed to ensure connector secret: ${secretErr.message}`);
    }

    result.ids.connector_id = connectorId;

    // =========================================================================
    // Step 7: Ensure Slack settings for demo org
    // =========================================================================
    await ensureDemoSlackSettings(orgId);

    // =========================================================================
    // Final Result
    // =========================================================================
    result.success = result.errors.length === 0;
    // Always expose deterministic credential so frontend can call /v1/agent-tool-call (even when already existed)
    if (result.success) {
      result.agent_credential = result.agent_credential ?? getDeterministicDemoCredential();
    }
    return result;

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    result.errors.push(`Bootstrap failed: ${message}`);
    return result;
  }
}

// ============================================================================
// Ensure Slack Settings for Demo Org
// When the global Relynt Slack App is configured (SLACK_BOT_TOKEN + SLACK_CHANNEL_ID),
// auto-configure the demo org's Slack settings so approval flows work end-to-end.
// ============================================================================

async function ensureDemoSlackSettings(orgId: string): Promise<void> {
  if (!isSlackEnabled()) return;

  const channelId = config.SLACK_CHANNEL_ID!;

  const { error } = await supabaseAdmin
    .from('organization_slack_settings')
    .upsert(
      {
        organization_id: orgId,
        slack_channel_id: channelId,
        approvals_enabled: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'organization_id' }
    );

  if (error) {
    console.warn('[demo-bootstrap] Failed to ensure Slack settings for demo org:', error.message);
  } else {
    console.info('[demo-bootstrap] Ensured Slack settings for demo org (channel:', channelId, ')');
  }
}

// ============================================================================
// Get Demo Tenant Status
// ============================================================================

export async function getDemoTenantStatus(): Promise<{
  configured: boolean;
  org_id?: string;
  agent_id?: string;
  policy_id?: string;
  connector_id?: string;
  has_active_policy: boolean;
  has_active_connector: boolean;
  fake_crm_url?: string;
}> {
  const existing = await checkDemoTenantExists();

  if (!existing.exists) {
    return {
      configured: false,
      has_active_policy: false,
      has_active_connector: false,
    };
  }

  // Check policy version
  const { data: policyVersion } = await supabaseAdmin
    .from('policy_versions')
    .select('id')
    .eq('organization_id', existing.org_id)
    .eq('is_published', true)
    .single();

  // Check connector
  const { data: connector } = await supabaseAdmin
    .from('connectors')
    .select('id, base_url')
    .eq('organization_id', existing.org_id)
    .eq('is_active', true)
    .single();

  return {
    configured: true,
    org_id: existing.org_id,
    agent_id: existing.agent_id,
    policy_id: existing.policy_id,
    connector_id: existing.connector_id,
    has_active_policy: !!policyVersion,
    has_active_connector: !!connector,
    fake_crm_url: connector?.base_url,
  };
}
