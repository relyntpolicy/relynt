import { FastifyPluginAsync } from 'fastify';
import agentsRoutes from './agents.js';
import policiesRoutes from './policies.js';
import receiptsRoutes from './receipts.js';
import connectorsRoutes from './connectors.js';
import slackSettingsRoutes from './slack.js';
import demoRoutes from './demo.js';
import { requireAuth, requireOrg, getCurrentOrgId } from '../../../plugins/auth.js';
import { supabaseAdmin } from '../../../lib/supabase.js';


/**
 * Dashboard API routes
 * Base path: /v1/dashboard
 *
 * All routes require authentication and organization context.
 * Response metadata includes current organization info.
 */
const dashboardRoutes: FastifyPluginAsync = async (fastify) => {
  // Add response hook to include org metadata
  fastify.addHook('onSend', async (request, reply, payload) => {
    // Only add metadata to JSON responses with auth context
    if (
      request.auth?.org &&
      reply.getHeader('content-type')?.toString().includes('application/json') &&
      typeof payload === 'string'
    ) {
      try {
        const data = JSON.parse(payload);
        // Add metadata if not already present
        if (!data._meta) {
          data._meta = {
            organization: {
              id: request.auth.org.organizationId,
              name: request.auth.org.organization.name,
              slug: request.auth.org.organization.slug,
            },
            role: request.auth.org.role,
            timestamp: new Date().toISOString(),
          };
          return JSON.stringify(data);
        }
      } catch {
        // Not JSON or parse error, return as-is
      }
    }
    return payload;
  });

  /**
   * GET /v1/dashboard
   * Dashboard overview - returns org info and summary stats
   * Requires: auth + org (viewer+)
   */
  fastify.get(
    '/',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const orgId = getCurrentOrgId(request)!;
      const supabase = request.supabaseUser!;

      // Fetch summary counts in parallel
      const [agentsResult, policiesResult, receiptsResult, pendingApprovalsResult, connectorsResult] =
        await Promise.all([
          supabase
            .from('agents')
            .select('id', { count: 'exact', head: true })
            .eq('organization_id', orgId)
            .eq('is_active', true),
          supabase
            .from('policies')
            .select('id', { count: 'exact', head: true })
            .eq('organization_id', orgId)
            .eq('is_active', true),
          supabase
            .from('receipts')
            .select('id', { count: 'exact', head: true })
            .eq('organization_id', orgId),
          supabase
            .from('approvals')
            .select('id', { count: 'exact', head: true })
            .eq('organization_id', orgId)
            .eq('status', 'pending'),
          supabase
            .from('connectors')
            .select('id', { count: 'exact', head: true })
            .eq('organization_id', orgId)
            .eq('is_active', true),
        ]);

      // Get recent receipts (last 24 hours)
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count: recentReceipts } = await supabase
        .from('receipts')
        .select('id', { count: 'exact', head: true })
        .eq('organization_id', orgId)
        .gte('created_at', oneDayAgo);

      return {
        summary: {
          active_agents: agentsResult.count ?? 0,
          active_policies: policiesResult.count ?? 0,
          total_receipts: receiptsResult.count ?? 0,
          pending_approvals: pendingApprovalsResult.count ?? 0,
          active_connectors: connectorsResult.count ?? 0,
          receipts_last_24h: recentReceipts ?? 0,
        },
      };
    }
  );

  /**
   * GET /v1/dashboard/onboarding-checklist
   * Returns checklist for current org (tenant-aware onboarding)
   * Requires: auth + org (viewer+)
   */
  fastify.get(
    '/onboarding-checklist',
    { preHandler: [requireAuth, requireOrg] },
    async (request, reply) => {
      const orgId = getCurrentOrgId(request)!;
      const supabase = request.supabaseUser!;

      const [agentsResult, policiesResult, connectorsResult, receiptsResult] = await Promise.all([
        supabase
          .from('agents')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('is_active', true),
        supabase
          .from('policies')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('is_active', true),
        supabase
          .from('connectors')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('is_active', true),
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId),
      ]);

      const agentsCount = agentsResult.count ?? 0;
      const policiesCount = policiesResult.count ?? 0;
      const connectorsCount = connectorsResult.count ?? 0;
      const receiptsCount = receiptsResult.count ?? 0;

      let hasCredential = false;
      if (agentsCount > 0) {
        const { data: creds } = await supabaseAdmin
          .from('agent_credentials')
          .select('id')
          .eq('organization_id', orgId)
          .eq('is_active', true)
          .limit(1);
        hasCredential = !!(creds && creds.length > 0);
      }

      // Check Slack: channel configured + approvals enabled
      // All tenants share the global Relynt Slack App — no per-tenant install required.
      const { data: slackSettings } = await supabaseAdmin
        .from('organization_slack_settings')
        .select('approvals_enabled, slack_channel_id')
        .eq('organization_id', orgId)
        .maybeSingle();

      const slackConnected = !!(
        slackSettings?.slack_channel_id &&
        slackSettings?.approvals_enabled
      );

      const checklist = {
        organization: {
          done: true,
          label: 'Organization created',
          detail: 'Your workspace is set up',
          href: '/app',
        },
        slack: {
          done: slackConnected,
          label: 'Slack connected',
          detail: slackConnected ? 'Workspace connected and channel configured' : 'Connect Slack for approval notifications',
          href: '/app/settings/slack',
        },
        agent: {
          done: agentsCount > 0,
          label: 'Agent registered',
          detail: agentsCount > 0 ? `${agentsCount} agent(s) registered` : 'Create an agent in the dashboard',
          href: '/app/agents',
        },
        credential: {
          done: hasCredential,
          label: 'Agent credential active',
          detail: hasCredential ? 'Credential rotated and active' : 'Rotate credentials on the Integration page',
          href: '/app/agents',
        },
        policy: {
          done: policiesCount > 0,
          label: 'Policy published',
          detail: policiesCount > 0 ? `${policiesCount} active policy(ies)` : 'Publish at least one policy version',
          href: '/app/policies',
        },
        connector: {
          done: connectorsCount > 0,
          label: 'Connector configured',
          detail: connectorsCount > 0 ? `${connectorsCount} connector(s)` : 'Set up a tool connector',
          href: '/app/policies',
        },
        test_request: {
          done: receiptsCount > 0,
          label: 'Test request succeeded',
          detail: receiptsCount > 0 ? 'At least one request processed' : 'Send a test request from the Integration page',
          href: '/app/agents',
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
    }
  );

  // Register resource routes
  await fastify.register(agentsRoutes, { prefix: '/agents' });
  await fastify.register(policiesRoutes, { prefix: '/policies' });
  await fastify.register(receiptsRoutes, { prefix: '/receipts' });
  await fastify.register(connectorsRoutes, { prefix: '/connectors' });
  await fastify.register(slackSettingsRoutes, { prefix: '/slack' });
  await fastify.register(demoRoutes, { prefix: '/demo' });
};

export default dashboardRoutes;
