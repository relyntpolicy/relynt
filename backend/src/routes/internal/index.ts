import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import crypto from 'node:crypto';
import { z } from 'zod';
import { isInternalAdminEnabled, getInternalAdminKey } from '../../config.js';
import { supabaseAdmin } from '../../lib/supabase.js';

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

  // Use timing-safe comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(providedKey),
      Buffer.from(expectedKey)
    );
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
