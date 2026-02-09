import crypto from 'node:crypto';
import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth, requireOrg, requireRole, getCurrentOrgId } from '../../../plugins/auth.js';
import { supabaseAdmin } from '../../../lib/supabase.js';
import { getOrgSlackConfig } from '../../../services/slack.js';
import { processApprovalDecision, getApproval } from '../../../services/approval.js';
import { createReceipt } from '../../../services/receipt.js';
import { executeConnector, hasConnector } from '../../../services/connector.js';
import { clearPolicyCache } from '../../../services/policy.js';

// ---------------------------------------------------------------------------
// Demo resource names (used to find-or-create within each tenant)
// ---------------------------------------------------------------------------
const DEMO_AGENT_NAME = 'demo-bot';
const DEMO_POLICY_NAME = 'Demo Policy';
const DEMO_CONNECTOR_NAME = 'Fake CRM Connector';

const DEMO_POLICY_CONTENT = {
  rules: [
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

/** Deterministic credential derived from org ID so it's stable across bootstrap calls. */
function getDemoCredential(orgId: string): string {
  return `rlyt_demo_${crypto.createHash('sha256').update(`demo:${orgId}`).digest('hex').slice(0, 32)}`;
}

// ---------------------------------------------------------------------------
// Dashboard demo routes
// Base path: /v1/dashboard/demo
// All routes use dashboard auth (JWT + org context)
// ---------------------------------------------------------------------------
const dashboardDemoRoutes: FastifyPluginAsync = async (fastify) => {
  // =========================================================================
  // POST /v1/dashboard/demo/bootstrap
  // Create demo agent, policy, connector within the current tenant's org
  // Idempotent: safe to call multiple times
  // =========================================================================
  fastify.post(
    '/bootstrap',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, reply) => {
      const orgId = getCurrentOrgId(request)!;

      const schema = z.object({
        fake_crm_url: z.string().url().optional(),
        fake_crm_api_key: z.string().min(1).optional(),
      });
      const parseResult = schema.safeParse(request.body ?? {});
      if (!parseResult.success) {
        return reply.status(400).send({ error: 'Invalid request', details: parseResult.error.flatten() });
      }

      const {
        fake_crm_url = 'http://localhost:4000',
        fake_crm_api_key = 'demo-api-key-12345',
      } = parseResult.data;

      const errors: string[] = [];

      try {
        // --- Agent ---
        let agentId: string;
        const { data: existingAgent } = await supabaseAdmin
          .from('agents')
          .select('id')
          .eq('organization_id', orgId)
          .eq('name', DEMO_AGENT_NAME)
          .maybeSingle();

        if (existingAgent) {
          agentId = existingAgent.id;
        } else {
          const { data: newAgent, error: agentErr } = await supabaseAdmin
            .from('agents')
            .insert({
              organization_id: orgId,
              name: DEMO_AGENT_NAME,
              description: 'Demo bot that updates CRM deals. Used for Relynt demo scenarios.',
              is_active: true,
            })
            .select('id')
            .single();
          if (agentErr || !newAgent) {
            errors.push(`Failed to create demo agent: ${agentErr?.message ?? 'unknown'}`);
            return reply.status(500).send({ success: false, errors });
          }
          agentId = newAgent.id;
        }

        // --- Credential (deterministic, rotated every bootstrap) ---
        const credentialSecret = getDemoCredential(orgId);

        // Revoke existing credentials for the demo agent
        await supabaseAdmin
          .from('agent_credentials')
          .update({ revoked_at: new Date().toISOString(), is_active: false, updated_at: new Date().toISOString() })
          .eq('agent_id', agentId);

        const { error: credErr } = await supabaseAdmin.rpc('create_agent_credential', {
          p_agent_id: agentId,
          p_organization_id: orgId,
          p_name: 'Demo Credential',
          p_secret: credentialSecret,
        });
        if (credErr) {
          errors.push(`Failed to create credential: ${credErr.message}`);
        }

        // --- Policy ---
        let policyId: string;
        const { data: existingPolicy } = await supabaseAdmin
          .from('policies')
          .select('id')
          .eq('organization_id', orgId)
          .eq('name', DEMO_POLICY_NAME)
          .maybeSingle();

        if (existingPolicy) {
          policyId = existingPolicy.id;
          // Ensure policy content is up to date
          await supabaseAdmin
            .from('policy_versions')
            .update({ content: DEMO_POLICY_CONTENT })
            .eq('policy_id', policyId)
            .eq('organization_id', orgId)
            .eq('is_published', true);
        } else {
          const { data: newPolicy, error: policyErr } = await supabaseAdmin
            .from('policies')
            .insert({
              organization_id: orgId,
              name: DEMO_POLICY_NAME,
              description: 'Demo policy: allow small changes, require approval for stage changes, deny owner changes.',
              is_active: true,
            })
            .select('id')
            .single();
          if (policyErr || !newPolicy) {
            errors.push(`Failed to create policy: ${policyErr?.message ?? 'unknown'}`);
          } else {
            policyId = newPolicy.id;
            const { error: versionErr } = await supabaseAdmin
              .from('policy_versions')
              .insert({
                policy_id: policyId,
                organization_id: orgId,
                version: 1,
                content: DEMO_POLICY_CONTENT,
                is_published: true,
              });
            if (versionErr) {
              errors.push(`Failed to create policy version: ${versionErr.message}`);
            }
          }
        }
        clearPolicyCache(orgId);

        // --- Connector ---
        let connectorId: string | undefined;
        const { data: existingConnector } = await supabaseAdmin
          .from('connectors')
          .select('id')
          .eq('organization_id', orgId)
          .eq('name', DEMO_CONNECTOR_NAME)
          .maybeSingle();

        if (existingConnector) {
          connectorId = existingConnector.id;
        } else {
          const { data: newConnector, error: connErr } = await supabaseAdmin
            .from('connectors')
            .insert({
              organization_id: orgId,
              name: DEMO_CONNECTOR_NAME,
              type: 'http',
              base_url: fake_crm_url,
              config: {
                actions: {
                  update_deal: { method: 'POST', path: '/deals/{resource_id}', headers: { Accept: 'application/json' } },
                },
                auth: { type: 'bearer', secret_key: 'api_key' },
                default_headers: { 'X-Source': 'relynt-gateway', 'X-Demo': 'true' },
                timeout_ms: 30000,
              },
              is_active: true,
            })
            .select('id')
            .single();
          if (connErr || !newConnector) {
            errors.push(`Failed to create connector: ${connErr?.message ?? 'unknown'}`);
          } else {
            connectorId = newConnector.id;
          }
        }

        // Ensure connector secret
        if (connectorId) {
          await supabaseAdmin
            .from('connector_secrets')
            .upsert(
              {
                connector_id: connectorId,
                organization_id: orgId,
                key_name: 'api_key',
                encrypted_value: Buffer.from(fake_crm_api_key),
              },
              { onConflict: 'connector_id,key_name' }
            );
        }

        const success = errors.length === 0;

        return reply.status(success ? 200 : 207).send({
          success,
          agent_id: agentId,
          agent_credential: credentialSecret,
          errors: errors.length > 0 ? errors : undefined,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        fastify.log.error({ err }, 'Per-tenant demo bootstrap failed');
        return reply.status(500).send({ success: false, errors: [message] });
      }
    }
  );

  // =========================================================================
  // GET /v1/dashboard/demo/slack-status
  // Whether Slack is configured for this tenant
  // =========================================================================
  fastify.get(
    '/slack-status',
    { preHandler: [requireAuth, requireOrg] },
    async (request, reply) => {
      const orgId = getCurrentOrgId(request)!;
      const slackConfig = await getOrgSlackConfig(orgId);
      return reply.send({
        enabled: !!(slackConfig && slackConfig.approvalsEnabled),
        channel_id: slackConfig?.channelId ?? undefined,
      });
    }
  );

  // =========================================================================
  // GET /v1/dashboard/demo/approvals/pending
  // List pending approvals for the current tenant
  // =========================================================================
  fastify.get(
    '/approvals/pending',
    { preHandler: [requireAuth, requireOrg] },
    async (request, reply) => {
      const orgId = getCurrentOrgId(request)!;
      const { data, error } = await supabaseAdmin
        .from('approvals')
        .select(`
          id, agent_id, action, resource, payload, risk_level,
          request_summary, created_at, expires_at,
          agents ( id, name )
        `)
        .eq('organization_id', orgId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        return reply.status(500).send({ error: 'Failed to fetch pending approvals' });
      }

      const approvals = (data ?? []).map((a) => {
        const agentsRaw = a.agents as unknown;
        const agent = Array.isArray(agentsRaw) ? agentsRaw[0] : agentsRaw;
        const agentTyped = agent as { id: string; name: string } | null | undefined;
        return {
          id: a.id,
          agent_id: a.agent_id,
          agent_name: agentTyped?.name ?? 'Unknown Agent',
          action: a.action,
          resource: a.resource,
          payload: a.payload,
          risk_level: a.risk_level,
          request_summary: a.request_summary,
          created_at: a.created_at,
          expires_at: a.expires_at,
        };
      });

      return reply.send({ approvals, count: approvals.length });
    }
  );

  // =========================================================================
  // GET /v1/dashboard/demo/approvals/:id
  // Single approval status (for polling when Slack resolves)
  // =========================================================================
  fastify.get<{ Params: { id: string } }>(
    '/approvals/:id',
    { preHandler: [requireAuth, requireOrg] },
    async (request, reply) => {
      const { id: approvalId } = request.params as { id: string };
      const approval = await getApproval(approvalId);
      if (!approval) {
        return reply.status(404).send({ error: 'Approval not found' });
      }
      return reply.send({
        id: approval.id,
        status: approval.status,
        decided_by: approval.decidedBy,
        decided_at: approval.decidedAt,
        action: approval.action,
        resource: approval.resource,
      });
    }
  );

  // =========================================================================
  // POST /v1/dashboard/demo/approvals/:id/decide
  // Process approval decision (simulates Slack approve/deny)
  // =========================================================================
  fastify.post<{ Params: { id: string } }>(
    '/approvals/:id/decide',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, reply) => {
      const { id: approvalId } = request.params as { id: string };

      const schema = z.object({
        decision: z.enum(['approved', 'denied']),
        decided_by: z.string().optional().default('Demo User'),
      });

      const parseResult = schema.safeParse(request.body);
      if (!parseResult.success) {
        return reply.status(400).send({ error: 'Invalid request', details: parseResult.error.flatten() });
      }

      const { decision, decided_by } = parseResult.data;

      try {
        const result = await processApprovalDecision(approvalId, decision, `demo:${decided_by}`);

        if (!result.success) {
          return reply.status(400).send({
            error: result.error ?? 'Failed to process approval',
            approval_status: result.approval?.status,
          });
        }

        // Denied → create deny receipt and return
        if (decision === 'denied') {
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
            metadata: { approval_source: 'demo_simulator', decided_by },
          });

          return reply.send({
            success: true,
            decision: 'denied',
            receipt_id: receipt.id,
            message: `Request denied by ${decided_by}`,
          });
        }

        // Approved → execute connector, create receipt
        const connectorExists = await hasConnector(
          result.approval.organizationId,
          result.approval.action
        );

        let connectorResult: Awaited<ReturnType<typeof executeConnector>> | null = null;
        let executionSuccess = true;
        let executionError: string | undefined;

        if (connectorExists) {
          connectorResult = await executeConnector({
            organizationId: result.approval.organizationId,
            action: result.approval.action,
            resource: result.approval.resource,
            payload: result.approval.payload,
            idempotencyKey: `demo-approval:${approvalId}`,
          });
          executionSuccess = connectorResult.success;
          executionError = connectorResult.error;
        }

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
            connector_status_code: connectorResult?.statusCode,
            connector_duration_ms: connectorResult?.durationMs,
            connector_error: connectorResult?.error,
            response_hash: connectorResult?.responseHash,
            tool_response: connectorResult?.responseBody,
          },
        });

        return reply.send({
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
        const message = err instanceof Error ? err.message : 'Unknown error';
        fastify.log.error({ err, approvalId }, 'Failed to process demo approval decision');
        return reply.status(500).send({ error: 'Failed to process approval decision', message });
      }
    }
  );

  // =========================================================================
  // GET /v1/dashboard/demo/crm-state
  // Proxy to fake CRM /deals (avoids CORS + keeps API key server-side)
  // =========================================================================
  fastify.get(
    '/crm-state',
    { preHandler: [requireAuth, requireOrg] },
    async (_request, reply) => {
      const baseUrl = process.env.FAKE_CRM_URL || 'http://localhost:4000';
      const apiKey = process.env.DEMO_TOOL_API_KEY || 'demo-api-key-12345';
      try {
        const res = await fetch(`${baseUrl.replace(/\/$/, '')}/deals`, {
          headers: { 'X-API-Key': apiKey, Accept: 'application/json' },
        });
        if (!res.ok) {
          return reply.status(res.status).send({ error: 'Failed to fetch CRM state' });
        }
        const data = await res.json();
        return reply.send(data);
      } catch {
        return reply.status(502).send({ error: 'CRM unavailable' });
      }
    }
  );
};

export default dashboardDemoRoutes;
