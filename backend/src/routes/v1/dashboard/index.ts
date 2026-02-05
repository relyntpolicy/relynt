import { FastifyPluginAsync } from 'fastify';
import agentsRoutes from './agents.js';
import policiesRoutes from './policies.js';
import receiptsRoutes from './receipts.js';
import connectorsRoutes from './connectors.js';
import { requireAuth, requireOrg, getCurrentOrgId } from '../../../plugins/auth.js';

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

  // Register resource routes
  await fastify.register(agentsRoutes, { prefix: '/agents' });
  await fastify.register(policiesRoutes, { prefix: '/policies' });
  await fastify.register(receiptsRoutes, { prefix: '/receipts' });
  await fastify.register(connectorsRoutes, { prefix: '/connectors' });
};

export default dashboardRoutes;
