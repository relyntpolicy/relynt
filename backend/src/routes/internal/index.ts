import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import crypto from 'node:crypto';
import { z } from 'zod';
import { isInternalAdminEnabled, getInternalAdminKey, isSlackEnabled, getSlackConfig, config } from '../../config.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import {
  bootstrapDemoTenant,
  getDemoTenantStatus,
  getDeterministicDemoCredential,
  DEMO_IDS,
} from '../../services/demo-bootstrap.js';
import { processApprovalDecision, getApproval } from '../../services/approval.js';
import { createReceipt } from '../../services/receipt.js';
import { executeConnector, hasConnector } from '../../services/connector.js';
import { evaluatePolicyForOrg } from '../../services/policy.js';

// ============================================================================
// Request Schemas
// ============================================================================

const createOrgSchema = z.object({
  org_name: z.string().min(1).max(100),
  org_slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens').optional(),
  owner_email: z.string().email(),
});

const setOrgSlackSchema = z.object({
  org_id: z.string().uuid(),
  slack_channel_id: z.string().min(1),
  slack_webhook_url: z.string().url().optional(),
  slack_enabled: z.boolean().default(true),
});

const bootstrapDemoSchema = z.object({
  org_id: z.string().uuid(),
});

// ============================================================================
// Admin Key Verification
// ============================================================================

function verifyAdminKey(request: FastifyRequest): boolean {
  if (!isInternalAdminEnabled()) {
    return false;
  }

  const providedKey = request.headers['x-admin-key'] as string | undefined;
  if (!providedKey) {
    return false;
  }

  const expectedKey = getInternalAdminKey();
  const providedBuf = Buffer.from(providedKey);
  const expectedBuf = Buffer.from(expectedKey);

  // Length must match for timingSafeEqual (otherwise it throws)
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  try {
    return crypto.timingSafeEqual(providedBuf, expectedBuf);
  } catch {
    return false;
  }
}

// ============================================================================
// Routes
// ============================================================================

export async function internalRoutes(fastify: FastifyInstance) {
  // Check if internal admin is enabled at startup
  if (!isInternalAdminEnabled()) {
    fastify.log.warn('Internal admin API is not configured (RELYNT_INTERNAL_ADMIN_KEY not set)');
  }

  // Add preHandler hook to verify admin key for all routes in this plugin
  fastify.addHook('preHandler', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!isInternalAdminEnabled()) {
      return reply.status(503).send({
        error: 'Internal admin API is not configured',
      });
    }

    if (!verifyAdminKey(request)) {
      request.log.warn('Internal admin API: X-Admin-Key rejected (missing or invalid)');
      return reply.status(401).send({
        error: 'Invalid or missing X-Admin-Key header',
      });
    }
  });

  // =========================================================================
  // POST /internal/create-org
  // Creates an organization and returns instructions for the owner
  // =========================================================================
  fastify.post('/internal/create-org', async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = createOrgSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.flatten(),
      });
    }

    const { org_name, org_slug, owner_email } = parseResult.data;

    // Generate slug if not provided
    const slug = org_slug ?? org_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Generate a claim code for the owner to use
    const _claimCode = crypto.randomBytes(16).toString('hex');

    try {
      // Check if org slug already exists
      const { data: existingOrg } = await supabaseAdmin
        .from('organizations')
        .select('id')
        .eq('slug', slug)
        .single();

      if (existingOrg) {
        return reply.status(409).send({
          error: 'Organization slug already exists',
          slug,
        });
      }

      // Check if user already exists in Supabase Auth
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
      const existingUser = existingUsers?.users?.find(u => u.email === owner_email);

      // Create organization (bypass the trigger by dropping and recreating after)
      // For v0, we'll create the org directly and store the claim code
      const orgId = crypto.randomUUID();

      const { error: orgError } = await supabaseAdmin
        .from('organizations')
        .insert({
          id: orgId,
          name: org_name,
          slug,
        });

      if (orgError) {
        // If the trigger failed (no auth user), the org might still be created
        // Check if org exists
        const { data: createdOrg } = await supabaseAdmin
          .from('organizations')
          .select('*')
          .eq('slug', slug)
          .single();

        if (!createdOrg) {
          throw new Error(`Failed to create organization: ${orgError.message}`);
        }
      }

      // Store the claim code in org metadata (or a separate table)
      // For v0, we'll use the organization's metadata field if it exists,
      // otherwise we'll just return the claim code
      await supabaseAdmin
        .from('organizations')
        .update({
          // Store claim info - will be cleared when claimed
          updated_at: new Date().toISOString(),
        })
        .eq('id', orgId);

      // Store claim code in a simple key-value approach
      // For v0, we'll use an org_claims table or just return instructions
      const response: {
        success: boolean;
        org_id: string;
        org_name: string;
        org_slug: string;
        owner_email: string;
        user_exists: boolean;
        instructions: string[];
        claim_code?: string;
        next_steps: {
          if_new_user: string[];
          if_existing_user: string[];
        };
      } = {
        success: true,
        org_id: orgId,
        org_name,
        org_slug: slug,
        owner_email,
        user_exists: !!existingUser,
        instructions: [
          `Organization "${org_name}" created with ID: ${orgId}`,
          `Owner email: ${owner_email}`,
        ],
        next_steps: {
          if_new_user: [
            '1. User should sign up at your app with the email provided',
            '2. After signup, call POST /internal/claim-org with org_id and user_id',
            '   Or have the user call the claim_organization RPC from the frontend',
          ],
          if_existing_user: [
            '1. Call POST /internal/claim-org with org_id and user_id to assign ownership',
            '   Or have the user call the claim_organization RPC from the frontend',
          ],
        },
      };

      // If user exists, we can directly create the membership
      if (existingUser) {
        const { error: membershipError } = await supabaseAdmin
          .from('memberships')
          .insert({
            user_id: existingUser.id,
            organization_id: orgId,
            role: 'owner',
          });

        if (membershipError) {
          response.instructions.push(`⚠️ Failed to create membership: ${membershipError.message}`);
          response.instructions.push('User will need to claim the org manually');
        } else {
          response.instructions.push(`✅ Membership created for existing user ${owner_email}`);
          response.next_steps = {
            if_new_user: [],
            if_existing_user: ['Organization is ready! User can access it immediately.'],
          };
        }
      }

      fastify.log.info({
        orgId,
        orgName: org_name,
        ownerEmail: owner_email,
        userExists: !!existingUser,
      }, 'Organization created via internal admin');

      return reply.status(201).send(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, orgName: org_name }, 'Failed to create organization');
      return reply.status(500).send({
        error: 'Failed to create organization',
        message,
      });
    }
  });

  // =========================================================================
  // POST /internal/claim-org
  // Assigns an existing user as owner of an unclaimed organization
  // =========================================================================
  fastify.post('/internal/claim-org', async (request: FastifyRequest, reply: FastifyReply) => {
    const schema = z.object({
      org_id: z.string().uuid(),
      user_id: z.string().uuid(),
    });

    const parseResult = schema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.flatten(),
      });
    }

    const { org_id, user_id } = parseResult.data;

    try {
      // Check if org exists
      const { data: org, error: orgError } = await supabaseAdmin
        .from('organizations')
        .select('*')
        .eq('id', org_id)
        .single();

      if (orgError || !org) {
        return reply.status(404).send({ error: 'Organization not found' });
      }

      // Check if org already has an owner
      const { data: existingOwner } = await supabaseAdmin
        .from('memberships')
        .select('*')
        .eq('organization_id', org_id)
        .eq('role', 'owner')
        .single();

      if (existingOwner) {
        return reply.status(409).send({
          error: 'Organization already has an owner',
          owner_user_id: existingOwner.user_id,
        });
      }

      // Check if user exists
      const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(user_id);
      if (userError || !userData.user) {
        return reply.status(404).send({ error: 'User not found' });
      }

      // Create membership
      const { error: membershipError } = await supabaseAdmin
        .from('memberships')
        .insert({
          user_id,
          organization_id: org_id,
          role: 'owner',
        });

      if (membershipError) {
        throw new Error(`Failed to create membership: ${membershipError.message}`);
      }

      fastify.log.info({ orgId: org_id, userId: user_id }, 'Organization claimed');

      return reply.status(200).send({
        success: true,
        org_id,
        user_id,
        message: 'Organization ownership assigned successfully',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, orgId: org_id, userId: user_id }, 'Failed to claim organization');
      return reply.status(500).send({
        error: 'Failed to claim organization',
        message,
      });
    }
  });

  // =========================================================================
  // POST /internal/set-org-slack
  // Configures Slack settings for an organization
  // =========================================================================
  fastify.post('/internal/set-org-slack', async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = setOrgSlackSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.flatten(),
      });
    }

    const { org_id, slack_channel_id, slack_webhook_url, slack_enabled } = parseResult.data;

    try {
      // Check if org exists
      const { data: org, error: orgError } = await supabaseAdmin
        .from('organizations')
        .select('*')
        .eq('id', org_id)
        .single();

      if (orgError || !org) {
        return reply.status(404).send({ error: 'Organization not found' });
      }

      // Check if org_settings table exists, if not we'll store in a different way
      // For v0, we'll try to upsert into an org_settings table
      const slackConfig = {
        slack_channel_id,
        slack_webhook_url,
        slack_enabled,
        updated_at: new Date().toISOString(),
      };

      // Try to upsert into org_settings
      const { error: settingsError } = await supabaseAdmin
        .from('org_settings')
        .upsert({
          organization_id: org_id,
          ...slackConfig,
        }, {
          onConflict: 'organization_id',
        });

      if (settingsError) {
        // Table might not exist, log and continue
        fastify.log.warn({ error: settingsError.message }, 'org_settings table may not exist, storing in memory');

        // For v0, just return success - the Slack config is at the gateway level anyway
        return reply.status(200).send({
          success: true,
          org_id,
          message: 'Slack configuration noted (org_settings table not available)',
          config: slackConfig,
          note: 'For v0, Slack is configured at the gateway level via environment variables',
        });
      }

      fastify.log.info({ orgId: org_id }, 'Slack configuration updated');

      return reply.status(200).send({
        success: true,
        org_id,
        config: slackConfig,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, orgId: org_id }, 'Failed to set Slack config');
      return reply.status(500).send({
        error: 'Failed to set Slack configuration',
        message,
      });
    }
  });

  // =========================================================================
  // POST /internal/bootstrap-demo
  // Creates sample agent, policy, and connector for demo purposes
  // =========================================================================
  fastify.post('/internal/bootstrap-demo', async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = bootstrapDemoSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.flatten(),
      });
    }

    const { org_id } = parseResult.data;

    try {
      // Check if org exists
      const { data: org, error: orgError } = await supabaseAdmin
        .from('organizations')
        .select('*')
        .eq('id', org_id)
        .single();

      if (orgError || !org) {
        return reply.status(404).send({ error: 'Organization not found' });
      }

      const results: {
        agent?: { id: string; name: string; credential_secret?: string };
        policy?: { id: string; name: string; version: string };
        connector?: { id: string; name: string };
        errors: string[];
      } = { errors: [] };

      // -----------------------------------------------------------------------
      // 1. Create sample agent with credential
      // -----------------------------------------------------------------------
      const agentId = crypto.randomUUID();
      const agentSecret = `rlyt_${crypto.randomBytes(24).toString('hex')}`;

      const { error: agentError } = await supabaseAdmin
        .from('agents')
        .insert({
          id: agentId,
          organization_id: org_id,
          name: 'Demo Agent',
          description: 'Sample agent for testing the Relynt gateway',
          is_active: true,
        });

      if (agentError) {
        results.errors.push(`Failed to create agent: ${agentError.message}`);
      } else {
        // Create agent credential
        const { error: credError } = await supabaseAdmin
          .from('agent_credentials')
          .insert({
            agent_id: agentId,
            organization_id: org_id,
            name: 'Demo Credential',
            credential_hash: agentSecret, // For v0, we'll store plaintext; in prod use hash_agent_secret RPC
            is_active: true,
          });

        if (credError) {
          results.errors.push(`Failed to create credential: ${credError.message}`);
          // Try with hashing RPC
          const { error: credError2 } = await supabaseAdmin.rpc('create_agent_credential', {
            p_agent_id: agentId,
            p_organization_id: org_id,
            p_name: 'Demo Credential',
            p_secret: agentSecret,
          });

          if (credError2) {
            results.errors.push(`Failed to create credential via RPC: ${credError2.message}`);
          } else {
            results.agent = {
              id: agentId,
              name: 'Demo Agent',
              credential_secret: agentSecret,
            };
          }
        } else {
          results.agent = {
            id: agentId,
            name: 'Demo Agent',
            credential_secret: agentSecret,
          };
        }
      }

      // -----------------------------------------------------------------------
      // 2. Create sample policy
      // -----------------------------------------------------------------------
      const policyId = crypto.randomUUID();
      const policyVersion = '1.0.0';

      const samplePolicyRules = {
        version: policyVersion,
        default_decision: 'deny',
        rules: [
          {
            name: 'Allow low-risk reads',
            action: '*_read',
            resource_pattern: '*',
            decision: 'allow',
            risk_level: 'low',
          },
          {
            name: 'Allow deal updates under $10k',
            action: 'update_deal',
            resource_pattern: 'crm:deal:*',
            decision: 'allow',
            risk_level: 'medium',
            conditions: {
              max_amount_change: 10000,
            },
          },
          {
            name: 'Require approval for large deal updates',
            action: 'update_deal',
            resource_pattern: 'crm:deal:*',
            decision: 'pending_approval',
            risk_level: 'high',
            conditions: {
              min_amount_change: 10000,
            },
          },
          {
            name: 'Require approval for stage changes to closed-won',
            action: 'update_deal',
            resource_pattern: 'crm:deal:*',
            decision: 'pending_approval',
            risk_level: 'high',
            conditions: {
              require_approval_if_stage: ['closed-won', 'closed-lost'],
            },
          },
          {
            name: 'Deny delete operations',
            action: '*_delete',
            resource_pattern: '*',
            decision: 'deny',
            risk_level: 'high',
            reason: 'Delete operations are not allowed',
          },
        ],
      };

      const { error: policyError } = await supabaseAdmin
        .from('policies')
        .insert({
          id: policyId,
          organization_id: org_id,
          name: 'Demo Policy',
          description: 'Sample policy demonstrating allow, deny, and approval rules',
          is_active: true,
        });

      if (policyError) {
        results.errors.push(`Failed to create policy: ${policyError.message}`);
      } else {
        // Create policy version
        const { error: versionError } = await supabaseAdmin
          .from('policy_versions')
          .insert({
            policy_id: policyId,
            organization_id: org_id,
            version: policyVersion,
            rules: samplePolicyRules,
            is_active: true,
          });

        if (versionError) {
          results.errors.push(`Failed to create policy version: ${versionError.message}`);
        } else {
          results.policy = {
            id: policyId,
            name: 'Demo Policy',
            version: policyVersion,
          };
        }
      }

      // -----------------------------------------------------------------------
      // 3. Create sample connector
      // -----------------------------------------------------------------------
      const connectorId = crypto.randomUUID();

      const sampleConnectorConfig = {
        actions: {
          update_deal: {
            method: 'PATCH',
            path: '/deals/{resource_id}',
            headers: {
              'Accept': 'application/json',
            },
          },
          get_deal: {
            method: 'GET',
            path: '/deals/{resource_id}',
          },
          create_deal: {
            method: 'POST',
            path: '/deals',
          },
        },
        auth: {
          type: 'bearer',
          secret_key: 'api_key',
        },
        default_headers: {
          'X-Source': 'relynt-gateway',
        },
        timeout_ms: 30000,
      };

      const { error: connectorError } = await supabaseAdmin
        .from('connectors')
        .insert({
          id: connectorId,
          organization_id: org_id,
          name: 'Demo CRM Connector',
          type: 'http',
          base_url: 'https://api.example-crm.com/v1',
          config: sampleConnectorConfig,
          is_active: true,
        });

      if (connectorError) {
        results.errors.push(`Failed to create connector: ${connectorError.message}`);
      } else {
        results.connector = {
          id: connectorId,
          name: 'Demo CRM Connector',
        };

        // Create a placeholder secret (in real usage, this would be encrypted)
        const { error: secretError } = await supabaseAdmin
          .from('connector_secrets')
          .insert({
            connector_id: connectorId,
            organization_id: org_id,
            key_name: 'api_key',
            encrypted_value: Buffer.from('demo-api-key-replace-me'),
          });

        if (secretError) {
          results.errors.push(`Failed to create connector secret: ${secretError.message}`);
        }
      }

      fastify.log.info({
        orgId: org_id,
        agentCreated: !!results.agent,
        policyCreated: !!results.policy,
        connectorCreated: !!results.connector,
        errorCount: results.errors.length,
      }, 'Demo data bootstrapped');

      const hasErrors = results.errors.length > 0;

      return reply.status(hasErrors ? 207 : 201).send({
        success: !hasErrors || (results.agent || results.policy || results.connector),
        org_id,
        ...results,
        usage_example: results.agent ? {
          curl: `curl -X POST http://localhost:3001/v1/agent-tool-call \\
  -H "Authorization: Bearer ${results.agent.id}:${results.agent.credential_secret}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "instance_id": "test-instance-1",
    "action": "update_deal",
    "resource": "crm:deal:123",
    "payload": {
      "amount": 5000,
      "previous_amount": 3000,
      "stage": "negotiation"
    }
  }'`,
        } : undefined,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, orgId: org_id }, 'Failed to bootstrap demo data');
      return reply.status(500).send({
        error: 'Failed to bootstrap demo data',
        message,
      });
    }
  });

  // =========================================================================
  // POST /internal/demo/bootstrap
  // Bootstrap the dedicated demo tenant with deterministic seed data
  // Idempotent: safe to call multiple times
  // =========================================================================
  fastify.post('/internal/demo/bootstrap', async (request: FastifyRequest, reply: FastifyReply) => {
    const schema = z.object({
      fake_crm_url: z.string().url().optional(),
      fake_crm_api_key: z.string().min(1).optional(),
      force_recreate: z.boolean().optional(),
    });

    const parseResult = schema.safeParse(request.body ?? {});
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.flatten(),
      });
    }

    const { fake_crm_url, fake_crm_api_key, force_recreate } = parseResult.data;

    // Gate: Only in non-production OR with admin key (already verified by preHandler)
    if (config.NODE_ENV === 'production') {
      fastify.log.warn('Demo bootstrap called in production environment');
      // Still allowed since admin key was verified
    }

    try {
      const result = await bootstrapDemoTenant({
        fakeCrmUrl: fake_crm_url,
        fakeCrmApiKey: fake_crm_api_key,
        forceRecreate: force_recreate,
      });

      // Always include demo credential when bootstrap succeeded so Run Action works
      const agentCredential = result.agent_credential ?? (result.success ? getDeterministicDemoCredential() : undefined);

      fastify.log.info({
        success: result.success,
        alreadyExisted: result.already_existed,
        created: result.created,
        errorCount: result.errors.length,
        credentialInResponse: !!agentCredential,
      }, 'Demo tenant bootstrap completed');
      if (result.success && !agentCredential) {
        fastify.log.warn('Demo bootstrap succeeded but agent_credential is missing in response — Run Action will likely get 403');
      }
      if (result.errors.length > 0) {
        fastify.log.warn({ errors: result.errors }, 'Demo bootstrap had errors');
      }

      // Return appropriate status
      const status = result.success
        ? (result.already_existed ? 200 : 201)
        : 207; // Multi-status if partial success

      return reply.status(status).send({
        success: result.success,
        already_existed: result.already_existed,
        created: result.created,
        ids: result.ids,
        agent_credential: agentCredential,
        errors: result.errors.length > 0 ? result.errors : undefined,
        demo_actions: {
          allow: {
            description: 'Small amount change (under $5000)',
            payload: {
              action: 'update_deal',
              resource: 'crm:deal:1',
              payload: { amount: 52000, previous_amount: 50000 },
            },
          },
          pending_approval: {
            description: 'Stage change to closed-won',
            payload: {
              action: 'update_deal',
              resource: 'crm:deal:1',
              payload: { stage: 'closed-won' },
            },
          },
          deny: {
            description: 'Attempt to change owner field (forbidden)',
            payload: {
              action: 'update_deal',
              resource: 'crm:deal:1',
              payload: { owner: 'new-owner@example.com' },
            },
          },
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err }, 'Demo tenant bootstrap failed');
      return reply.status(500).send({
        error: 'Failed to bootstrap demo tenant',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/status
  // Check the status of the demo tenant
  // =========================================================================
  fastify.get('/internal/demo/status', async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const status = await getDemoTenantStatus();

      return reply.status(200).send({
        demo_tenant: status,
        demo_ids: DEMO_IDS,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err }, 'Failed to get demo tenant status');
      return reply.status(500).send({
        error: 'Failed to get demo tenant status',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/slack-status
  // Whether Slack is configured (frontend uses this to show real Slack vs simulator)
  // =========================================================================
  fastify.get('/internal/demo/slack-status', async (_request: FastifyRequest, reply: FastifyReply) => {
    const enabled = isSlackEnabled();
    const payload: { enabled: boolean; channel_id?: string } = { enabled };
    if (enabled) {
      try {
        const slackConfig = getSlackConfig();
        payload.channel_id = slackConfig.channelId;
      } catch {
        payload.enabled = false;
      }
    }
    return reply.status(200).send(payload);
  });

  // =========================================================================
  // GET /internal/demo/approvals/:id
  // Single approval status (for polling when Slack resolves an approval)
  // =========================================================================
  fastify.get<{ Params: { id: string } }>('/internal/demo/approvals/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id: approvalId } = request.params as { id: string };
    try {
      const approval = await getApproval(approvalId);
      if (!approval) {
        return reply.status(404).send({ error: 'Approval not found' });
      }
      return reply.status(200).send({
        id: approval.id,
        status: approval.status,
        decided_by: approval.decidedBy,
        decided_at: approval.decidedAt,
        action: approval.action,
        resource: approval.resource,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, approvalId }, 'Failed to get approval');
      return reply.status(500).send({
        error: 'Failed to get approval',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/crm-state
  // Proxy to fake CRM /deals for live CRM state panel (avoids CORS + key in frontend)
  // =========================================================================
  fastify.get('/internal/demo/crm-state', async (_request: FastifyRequest, reply: FastifyReply) => {
    const baseUrl = process.env.FAKE_CRM_URL || 'http://localhost:4000';
    const apiKey = process.env.DEMO_TOOL_API_KEY || 'demo-api-key-12345';
    try {
      const res = await fetch(`${baseUrl.replace(/\/$/, '')}/deals`, {
        headers: {
          'X-API-Key': apiKey,
          'Accept': 'application/json',
        },
      });
      if (!res.ok) {
        return reply.status(res.status).send({
          error: 'Failed to fetch CRM state',
          status: res.status,
        });
      }
      const data = await res.json();
      return reply.status(200).send(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.warn({ err }, 'CRM state fetch failed');
      return reply.status(502).send({
        error: 'CRM unavailable',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/receipts
  // List receipts for the demo tenant (for UI display)
  // =========================================================================
  fastify.get('/internal/demo/receipts', async (request: FastifyRequest, reply: FastifyReply) => {
    const schema = z.object({
      limit: z.coerce.number().min(1).max(100).default(20),
      offset: z.coerce.number().min(0).default(0),
    });

    const query = schema.parse(request.query ?? {});

    try {
      const { data, error, count } = await supabaseAdmin
        .from('receipts')
        .select(`
          id,
          agent_id,
          instance_id,
          action,
          resource,
          decision,
          risk_level,
          policy_version,
          request_hash,
          response_hash,
          approval_id,
          metadata,
          created_at,
          agents (
            id, name
          )
        `, { count: 'exact' })
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .order('created_at', { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw new Error(`Failed to fetch receipts: ${error.message}`);
      }

      // Transform data
      const receipts = (data ?? []).map((receipt) => {
        const agentsRaw = receipt.agents as unknown;
        const agent = Array.isArray(agentsRaw) ? agentsRaw[0] : agentsRaw;
        const agentTyped = agent as { id: string; name: string } | null | undefined;

        return {
          id: receipt.id,
          agent_id: receipt.agent_id,
          agent_name: agentTyped?.name ?? null,
          instance_id: receipt.instance_id,
          action: receipt.action,
          resource: receipt.resource,
          decision: receipt.decision,
          risk_level: receipt.risk_level,
          policy_version: receipt.policy_version,
          request_hash: receipt.request_hash,
          response_hash: receipt.response_hash,
          has_approval: !!receipt.approval_id,
          approval_id: receipt.approval_id,
          metadata: receipt.metadata,
          created_at: receipt.created_at,
        };
      });

      return reply.status(200).send({
        receipts,
        pagination: {
          total: count ?? 0,
          limit: query.limit,
          offset: query.offset,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err }, 'Failed to fetch demo receipts');
      return reply.status(500).send({
        error: 'Failed to fetch receipts',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/receipts/:id
  // Get a single receipt with full details for the demo tenant
  // =========================================================================
  fastify.get<{ Params: { id: string } }>('/internal/demo/receipts/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    try {
      const { data, error } = await supabaseAdmin
        .from('receipts')
        .select(`
          id,
          agent_id,
          instance_id,
          action,
          resource,
          decision,
          risk_level,
          policy_version,
          request_hash,
          response_hash,
          approval_id,
          signature,
          idempotency_key,
          metadata,
          created_at,
          agents (
            id, name, description
          ),
          approvals (
            id, status, risk_level, requested_at, decided_at, decided_by, decision_reason
          )
        `)
        .eq('id', id)
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return reply.status(404).send({ error: 'Receipt not found' });
        }
        throw new Error(`Failed to fetch receipt: ${error.message}`);
      }

      // Transform relations
      const agentsRaw = data.agents as unknown;
      const agentData = Array.isArray(agentsRaw) ? agentsRaw[0] : agentsRaw;
      const agent = agentData as { id: string; name: string; description: string | null } | null | undefined;

      const approvalsRaw = data.approvals as unknown;
      const approvalData = Array.isArray(approvalsRaw) ? approvalsRaw[0] : approvalsRaw;
      const approval = approvalData as {
        id: string;
        status: string;
        risk_level: string;
        requested_at: string;
        decided_at: string | null;
        decided_by: string | null;
        decision_reason: string | null;
      } | null | undefined;

      return reply.status(200).send({
        receipt: {
          id: data.id,
          agent: agent ? {
            id: agent.id,
            name: agent.name,
            description: agent.description,
          } : null,
          instance_id: data.instance_id,
          action: data.action,
          resource: data.resource,
          decision: data.decision,
          risk_level: data.risk_level,
          policy_version: data.policy_version,
          request_hash: data.request_hash,
          response_hash: data.response_hash,
          signature: data.signature,
          idempotency_key: data.idempotency_key,
          metadata: data.metadata,
          created_at: data.created_at,
          approval: approval ? {
            id: approval.id,
            status: approval.status,
            risk_level: approval.risk_level,
            requested_at: approval.requested_at,
            decided_at: approval.decided_at,
            decided_by: approval.decided_by,
            decision_reason: approval.decision_reason,
          } : null,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, receiptId: id }, 'Failed to fetch demo receipt');
      return reply.status(500).send({
        error: 'Failed to fetch receipt',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/approvals/pending
  // List pending approvals for the demo tenant (for Slack simulator)
  // =========================================================================
  fastify.get('/internal/demo/approvals/pending', async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { data, error } = await supabaseAdmin
        .from('approvals')
        .select(`
          id,
          agent_id,
          action,
          resource,
          payload,
          risk_level,
          request_summary,
          created_at,
          expires_at,
          agents (
            id, name
          )
        `)
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch pending approvals: ${error.message}`);
      }

      // Transform data
      const approvals = (data ?? []).map((approval) => {
        const agentsRaw = approval.agents as unknown;
        const agent = Array.isArray(agentsRaw) ? agentsRaw[0] : agentsRaw;
        const agentTyped = agent as { id: string; name: string } | null | undefined;

        return {
          id: approval.id,
          agent_id: approval.agent_id,
          agent_name: agentTyped?.name ?? 'Unknown Agent',
          action: approval.action,
          resource: approval.resource,
          payload: approval.payload,
          risk_level: approval.risk_level,
          request_summary: approval.request_summary,
          created_at: approval.created_at,
          expires_at: approval.expires_at,
        };
      });

      return reply.status(200).send({
        approvals,
        count: approvals.length,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err }, 'Failed to fetch pending approvals');
      return reply.status(500).send({
        error: 'Failed to fetch pending approvals',
        message,
      });
    }
  });

  // =========================================================================
  // POST /internal/demo/approvals/:id/decide
  // Process an approval decision (simulates Slack approve/deny)
  // =========================================================================
  fastify.post<{ Params: { id: string } }>('/internal/demo/approvals/:id/decide', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id: approvalId } = request.params as { id: string };

    const schema = z.object({
      decision: z.enum(['approved', 'denied']),
      decided_by: z.string().optional().default('Demo User'),
    });

    const parseResult = schema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.flatten(),
      });
    }

    const { decision, decided_by } = parseResult.data;

    try {
      // Process the approval decision (same logic as Slack handler)
      const result = await processApprovalDecision(
        approvalId,
        decision,
        `demo:${decided_by}`
      );

      if (!result.success) {
        fastify.log.warn({
          approvalId,
          error: result.error,
        }, 'Demo approval decision failed');

        return reply.status(400).send({
          error: result.error ?? 'Failed to process approval',
          approval_status: result.approval?.status,
        });
      }

      // If denied, create receipt and return
      if (decision === 'denied') {
        try {
          const receipt = await createReceipt({
            organizationId: result.approval.organizationId,
            agentId: result.approval.agentId,
            instanceId: 'demo-approval',
            action: result.approval.action,
            resource: result.approval.resource,
            payload: result.approval.payload,
            policyVersion: result.approval.policyVersion ?? 'unknown',
            decision: 'deny',
            riskLevel: result.approval.riskLevel,
            approvalId: result.approval.id,
            approverId: `demo:${decided_by}`,
            metadata: {
              approval_source: 'demo_simulator',
              decided_by,
            },
          });

          fastify.log.info({ approvalId, decision }, 'Demo denial receipt created');

          return reply.status(200).send({
            success: true,
            decision: 'denied',
            receipt_id: receipt.id,
            message: `Request denied by ${decided_by}`,
          });
        } catch (err) {
          fastify.log.error({ err, approvalId }, 'Failed to create denial receipt');
          return reply.status(500).send({
            error: 'Failed to create denial receipt',
          });
        }
      }

      // Approved - Execute connector and create receipt
      fastify.log.info({ approvalId }, 'Demo approval granted, executing connector');

      // Check if connector exists
      const connectorExists = await hasConnector(
        result.approval.organizationId,
        result.approval.action
      );

      let connectorResult: Awaited<ReturnType<typeof executeConnector>> | null = null;
      let executionSuccess = true;
      let executionError: string | undefined;

      if (connectorExists) {
        // Execute connector
        connectorResult = await executeConnector({
          organizationId: result.approval.organizationId,
          action: result.approval.action,
          resource: result.approval.resource,
          payload: result.approval.payload,
          idempotencyKey: `demo-approval:${approvalId}`,
        });

        executionSuccess = connectorResult.success;
        executionError = connectorResult.error;

        fastify.log.info({
          approvalId,
          connectorId: connectorResult.connectorId,
          success: connectorResult.success,
          statusCode: connectorResult.statusCode,
          durationMs: connectorResult.durationMs,
        }, 'Connector execution completed');
      } else {
        fastify.log.info({ approvalId }, 'No connector configured, skipping execution');
      }

      // Create receipt for the execution result
      try {
        const receipt = await createReceipt({
          organizationId: result.approval.organizationId,
          agentId: result.approval.agentId,
          instanceId: 'demo-approval',
          action: result.approval.action,
          resource: result.approval.resource,
          payload: result.approval.payload,
          policyVersion: result.approval.policyVersion ?? 'unknown',
          decision: executionSuccess ? 'allow' : 'deny',
          riskLevel: result.approval.riskLevel,
          approvalId: result.approval.id,
          approverId: `demo:${decided_by}`,
          metadata: {
            approval_source: 'demo_simulator',
            decided_by,
            connector_executed: connectorExists,
            connector_id: connectorResult?.connectorId,
            connector_name: connectorResult?.connectorName,
            connector_status_code: connectorResult?.statusCode,
            connector_duration_ms: connectorResult?.durationMs,
            connector_error: connectorResult?.error,
            response_hash: connectorResult?.responseHash,
            tool_response: connectorResult?.responseBody,
          },
        });

        fastify.log.info({
          approvalId,
          executionSuccess,
          receiptId: receipt.id,
        }, 'Demo execution receipt created');

        return reply.status(200).send({
          success: true,
          decision: 'approved',
          receipt_id: receipt.id,
          connector_executed: connectorExists,
          connector_success: executionSuccess,
          connector_error: executionError,
          message: executionSuccess
            ? `Approved and executed by ${decided_by}`
            : `Approved but execution failed: ${executionError}`,
        });
      } catch (err) {
        fastify.log.error({ err, approvalId }, 'Failed to create execution receipt');
        return reply.status(500).send({
          error: 'Failed to create execution receipt',
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, approvalId }, 'Failed to process demo approval decision');
      return reply.status(500).send({
        error: 'Failed to process approval decision',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/stats
  // Get statistics for the demo tenant dashboard
  // =========================================================================
  fastify.get('/internal/demo/stats', async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Get total receipts
      const { count: totalReceipts, error: totalError } = await supabaseAdmin
        .from('receipts')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', DEMO_IDS.ORG_ID);

      if (totalError) {
        throw new Error(`Failed to count receipts: ${totalError.message}`);
      }

      // Get receipts by decision
      const { data: byDecision, error: decisionError } = await supabaseAdmin
        .from('receipts')
        .select('decision')
        .eq('organization_id', DEMO_IDS.ORG_ID);

      if (decisionError) {
        throw new Error(`Failed to fetch decision breakdown: ${decisionError.message}`);
      }

      const decisionCounts = {
        allow: 0,
        deny: 0,
        pending_approval: 0,
      };

      for (const receipt of byDecision ?? []) {
        const decision = receipt.decision as keyof typeof decisionCounts;
        if (decision in decisionCounts) {
          decisionCounts[decision]++;
        }
      }

      // Get receipts in last 24 hours
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count: receipts24h, error: recentError } = await supabaseAdmin
        .from('receipts')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .gte('created_at', twentyFourHoursAgo);

      if (recentError) {
        throw new Error(`Failed to count recent receipts: ${recentError.message}`);
      }

      // Get pending approvals count
      const { count: pendingApprovals, error: pendingError } = await supabaseAdmin
        .from('approvals')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .eq('status', 'pending');

      if (pendingError) {
        throw new Error(`Failed to count pending approvals: ${pendingError.message}`);
      }

      // Get recent activity (last 10 receipts)
      const { data: recentActivity, error: activityError } = await supabaseAdmin
        .from('receipts')
        .select(`
          id,
          action,
          resource,
          decision,
          risk_level,
          created_at,
          agents (
            id, name
          )
        `)
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .order('created_at', { ascending: false })
        .limit(10);

      if (activityError) {
        throw new Error(`Failed to fetch recent activity: ${activityError.message}`);
      }

      // Transform recent activity
      const activity = (recentActivity ?? []).map((receipt) => {
        const agentsRaw = receipt.agents as unknown;
        const agent = Array.isArray(agentsRaw) ? agentsRaw[0] : agentsRaw;
        const agentTyped = agent as { id: string; name: string } | null | undefined;

        // Calculate relative time
        const createdAt = new Date(receipt.created_at);
        const now = new Date();
        const diffMs = now.getTime() - createdAt.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        let relativeTime: string;
        if (diffMins < 1) {
          relativeTime = 'Just now';
        } else if (diffMins < 60) {
          relativeTime = `${diffMins} min ago`;
        } else if (diffHours < 24) {
          relativeTime = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        } else {
          relativeTime = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        }

        return {
          id: receipt.id,
          action: receipt.action,
          resource: receipt.resource,
          agent_name: agentTyped?.name ?? 'Unknown Agent',
          decision: receipt.decision,
          risk_level: receipt.risk_level,
          time: relativeTime,
          created_at: receipt.created_at,
        };
      });

      // Calculate approval rate
      const totalDecided = decisionCounts.allow + decisionCounts.deny;
      const approvalRate = totalDecided > 0
        ? ((decisionCounts.allow / totalDecided) * 100).toFixed(1)
        : '0.0';

      return reply.status(200).send({
        stats: {
          total_receipts: totalReceipts ?? 0,
          receipts_24h: receipts24h ?? 0,
          pending_approvals: pendingApprovals ?? 0,
          approval_rate: `${approvalRate}%`,
          by_decision: decisionCounts,
        },
        recent_activity: activity,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err }, 'Failed to fetch demo stats');
      return reply.status(500).send({
        error: 'Failed to fetch stats',
        message,
      });
    }
  });

  // =========================================================================
  // GET /internal/demo/agents
  // List agents for the demo organization
  // =========================================================================
  fastify.get('/internal/demo/agents', async (request: FastifyRequest, reply: FastifyReply) => {
    const schema = z.object({
      limit: z.coerce.number().min(1).max(100).default(50),
      offset: z.coerce.number().min(0).default(0),
    });

    const query = schema.parse(request.query ?? {});

    try {
      const { data, error, count } = await supabaseAdmin
        .from('agents')
        .select('id, name, description, is_active, created_at, updated_at', { count: 'exact' })
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .order('created_at', { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw new Error(`Failed to fetch agents: ${error.message}`);
      }

      return reply.status(200).send({
        agents: data ?? [],
        pagination: { total: count ?? 0, limit: query.limit, offset: query.offset },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err }, 'Failed to fetch demo agents');
      return reply.status(500).send({ error: 'Failed to fetch agents', message });
    }
  });

  // =========================================================================
  // GET /internal/demo/agents/:id
  // Get a single agent with credential metadata (never returns secrets)
  // =========================================================================
  fastify.get<{ Params: { id: string } }>('/internal/demo/agents/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    try {
      const { data, error } = await supabaseAdmin
        .from('agents')
        .select(`
          id, name, description, is_active, created_at, updated_at,
          agent_credentials (
            id, name, is_active, last_used_at, expires_at, created_at, revoked_at
          )
        `)
        .eq('id', id)
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return reply.status(404).send({ error: 'Agent not found' });
        }
        throw new Error(`Failed to fetch agent: ${error.message}`);
      }

      return reply.status(200).send({ agent: data });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, agentId: id }, 'Failed to fetch demo agent');
      return reply.status(500).send({ error: 'Failed to fetch agent', message });
    }
  });

  // =========================================================================
  // POST /internal/demo/agents/:id/credentials/rotate
  // Rotate agent credential - returns plaintext secret ONCE
  // =========================================================================
  fastify.post<{ Params: { id: string } }>('/internal/demo/agents/:id/credentials/rotate', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    const bodySchema = z.object({
      credential_name: z.string().min(1).max(100).default('default'),
      expires_in_days: z.coerce.number().min(1).max(365).optional(),
    });
    const body = bodySchema.parse(request.body ?? {});

    try {
      // Verify agent belongs to demo org
      const { data: agent, error: agentError } = await supabaseAdmin
        .from('agents')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .single();

      if (agentError || !agent) {
        return reply.status(404).send({ error: 'Agent not found' });
      }

      let expiresAt: string | null = null;
      if (body.expires_in_days) {
        const expDate = new Date();
        expDate.setDate(expDate.getDate() + body.expires_in_days);
        expiresAt = expDate.toISOString();
      }

      const { data, error } = await supabaseAdmin.rpc('rotate_agent_credential', {
        p_agent_id: id,
        p_credential_name: body.credential_name,
        p_expires_at: expiresAt,
      });

      if (error) {
        throw new Error(`Failed to rotate credential: ${error.message}`);
      }

      const result = data as { credential_id: string; plaintext_secret: string };

      fastify.log.info({ agentId: id, credentialId: result.credential_id }, 'Agent credential rotated via internal API');

      return reply.status(201).send({
        credential: {
          id: result.credential_id,
          name: body.credential_name,
          agent_id: id,
          agent_name: agent.name,
          expires_at: expiresAt,
        },
        secret: result.plaintext_secret,
        warning: 'Store this secret securely. It will not be shown again.',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, agentId: id }, 'Failed to rotate demo agent credential');
      return reply.status(500).send({ error: 'Failed to rotate credential', message });
    }
  });

  // =========================================================================
  // POST /internal/demo/agents/:id/test-request
  // Sends a test request through the policy engine for the given agent
  // Does NOT require agent credentials - runs server-side
  // Returns decision, receipt_id, and approval_id if applicable
  // =========================================================================
  fastify.post<{ Params: { id: string } }>('/internal/demo/agents/:id/test-request', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id: agentId } = request.params as { id: string };
    const body = (request.body || {}) as { idempotency_key?: string };
    const idempotencyKey = body.idempotency_key || undefined;

    try {
      // Verify agent belongs to demo org and is active
      const { data: agent, error: agentError } = await supabaseAdmin
        .from('agents')
        .select('id, name, is_active')
        .eq('id', agentId)
        .eq('organization_id', DEMO_IDS.ORG_ID)
        .single();

      if (agentError || !agent) {
        return reply.status(404).send({ error: 'Agent not found' });
      }

      if (!agent.is_active) {
        return reply.status(400).send({ error: 'Agent is not active' });
      }

      const testAction = {
        action: 'update_deal',
        resource: 'crm:deal:test',
        payload: { amount: 52000, previous_amount: 50000 },
      };

      // Evaluate policy
      const policyResult = await evaluatePolicyForOrg(DEMO_IDS.ORG_ID, testAction);

      // Create receipt
      const receipt = await createReceipt({
        organizationId: DEMO_IDS.ORG_ID,
        agentId,
        instanceId: 'integration-test',
        action: testAction.action,
        resource: testAction.resource,
        payload: testAction.payload,
        policyVersion: policyResult.policyVersion,
        decision: policyResult.decision,
        riskLevel: policyResult.riskLevel,
        metadata: {
          source: 'integration_test',
          test_request: true,
          ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
        },
      });

      const response = {
        decision: policyResult.decision,
        receipt_id: receipt.id,
        risk_level: policyResult.riskLevel,
        reason: policyResult.reason,
        policy_version: policyResult.policyVersion,
        idempotency_key: idempotencyKey || null,
        timestamp: new Date().toISOString(),
      };

      fastify.log.info({
        agentId,
        decision: policyResult.decision,
        receiptId: receipt.id,
        idempotencyKey,
      }, 'Integration test request completed');

      return reply.status(200).send(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, agentId }, 'Integration test request failed');
      return reply.status(500).send({ error: 'Test request failed', message });
    }
  });

  // =========================================================================
  // GET /internal/demo/onboarding-checklist
  // Aggregates all setup checks into a single response for the onboarding UI
  // =========================================================================
  fastify.get('/internal/demo/onboarding-checklist', async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      // 1. Demo tenant status (org, agent, policy, connector)
      const tenantStatus = await getDemoTenantStatus();

      // 2. Slack status
      const slackEnabled = isSlackEnabled();
      let slackChannelId: string | undefined;
      if (slackEnabled) {
        try {
          const slackConfig = getSlackConfig();
          slackChannelId = slackConfig.channelId;
        } catch {
          // ignore
        }
      }

      // 3. Check if any agent credentials exist
      let hasCredential = false;
      if (tenantStatus.agent_id) {
        const { data: creds } = await supabaseAdmin
          .from('agent_credentials')
          .select('id')
          .eq('agent_id', tenantStatus.agent_id)
          .eq('is_active', true)
          .limit(1);
        hasCredential = !!(creds && creds.length > 0);
      }

      // 4. Check if any receipts exist (test request succeeded at least once)
      let hasTestReceipt = false;
      if (tenantStatus.org_id) {
        const { data: receipts } = await supabaseAdmin
          .from('receipts')
          .select('id')
          .eq('organization_id', tenantStatus.org_id)
          .limit(1);
        hasTestReceipt = !!(receipts && receipts.length > 0);
      }

      const checklist = {
        organization: {
          done: tenantStatus.configured,
          label: 'Organization created',
          detail: tenantStatus.configured
            ? `${DEMO_IDS.ORG_NAME} (${DEMO_IDS.ORG_SLUG})`
            : 'Run bootstrap to create',
        },
        agent: {
          done: !!tenantStatus.agent_id,
          label: 'Agent registered',
          detail: tenantStatus.agent_id
            ? DEMO_IDS.AGENT_NAME
            : 'Create an agent in the dashboard',
          href: tenantStatus.agent_id
            ? `/app/agents/${tenantStatus.agent_id}`
            : '/app/agents',
        },
        credential: {
          done: hasCredential,
          label: 'Agent credential active',
          detail: hasCredential
            ? 'Credential rotated and active'
            : 'Rotate credentials on the Integration page',
          href: tenantStatus.agent_id
            ? `/app/agents/${tenantStatus.agent_id}/integration`
            : undefined,
        },
        policy: {
          done: tenantStatus.has_active_policy,
          label: 'Policy published',
          detail: tenantStatus.has_active_policy
            ? `Active policy: ${DEMO_IDS.POLICY_NAME}`
            : 'Publish at least one policy version',
          href: '/app/policies',
        },
        connector: {
          done: tenantStatus.has_active_connector,
          label: 'Connector configured',
          detail: tenantStatus.has_active_connector
            ? `${DEMO_IDS.CONNECTOR_NAME} → ${tenantStatus.fake_crm_url || 'configured'}`
            : 'Set up a tool connector',
        },
        slack: {
          done: slackEnabled,
          label: 'Slack connected',
          detail: slackEnabled
            ? `Channel: ${slackChannelId || 'configured'}`
            : 'Set SLACK_BOT_TOKEN, SLACK_SIGNING_SECRET, SLACK_CHANNEL_ID',
        },
        test_request: {
          done: hasTestReceipt,
          label: 'Test request succeeded',
          detail: hasTestReceipt
            ? 'At least one request processed through the gateway'
            : 'Send a test request from the Integration page',
          href: tenantStatus.agent_id
            ? `/app/agents/${tenantStatus.agent_id}/integration`
            : undefined,
        },
      };

      const totalSteps = Object.keys(checklist).length;
      const completedSteps = Object.values(checklist).filter((c) => c.done).length;

      return reply.status(200).send({
        checklist,
        progress: {
          completed: completedSteps,
          total: totalSteps,
          percentage: Math.round((completedSteps / totalSteps) * 100),
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err }, 'Failed to get onboarding checklist');
      return reply.status(500).send({ error: 'Failed to get onboarding checklist', message });
    }
  });

  // =========================================================================
  // GET /internal/health
  // Health check for internal admin API
  // =========================================================================
  fastify.get('/internal/health', async (_request: FastifyRequest, reply: FastifyReply) => {
    return reply.status(200).send({
      status: 'ok',
      service: 'internal-admin',
      timestamp: new Date().toISOString(),
    });
  });
}
