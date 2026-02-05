import { FastifyPluginAsync } from 'fastify';
import { requireAuth, requireOrg, getCurrentOrgId } from '../../../plugins/auth.js';
import { Errors } from '../../../lib/errors.js';
import { listReceiptsQuerySchema, uuidParamSchema } from '../../../schemas/dashboard.js';

/**
 * Receipt viewing routes
 * Base path: /v1/dashboard/receipts
 */
const receiptsRoutes: FastifyPluginAsync = async (fastify) => {
  /**
   * GET /receipts
   * List receipts with filters
   * Requires: auth + org (viewer+)
   */
  fastify.get(
    '/',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const orgId = getCurrentOrgId(request)!;
      const query = listReceiptsQuerySchema.parse(request.query);
      const supabase = request.supabaseUser!;

      // Build query with filters
      let dbQuery = supabase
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
          approver_id,
          idempotency_key,
          metadata,
          created_at,
          agents (
            id, name
          )
        `, { count: 'exact' })
        .eq('organization_id', orgId);

      // Apply filters
      if (query.decision) {
        dbQuery = dbQuery.eq('decision', query.decision);
      }

      if (query.risk_level) {
        dbQuery = dbQuery.eq('risk_level', query.risk_level);
      }

      if (query.agent_id) {
        dbQuery = dbQuery.eq('agent_id', query.agent_id);
      }

      if (query.start_date) {
        dbQuery = dbQuery.gte('created_at', query.start_date);
      }

      if (query.end_date) {
        dbQuery = dbQuery.lte('created_at', query.end_date);
      }

      // Search across action and resource
      if (query.search) {
        dbQuery = dbQuery.or(`action.ilike.%${query.search}%,resource.ilike.%${query.search}%`);
      }

      // Apply ordering and pagination
      const { data, error, count } = await dbQuery
        .order('created_at', { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw Errors.internal(`Failed to fetch receipts: ${error.message}`);
      }

      // Transform data to flatten agent info
      const receipts = (data ?? []).map((receipt) => {
        // Handle Supabase relation which may be object or array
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
          has_approval: !!receipt.approval_id,
          created_at: receipt.created_at,
        };
      });

      return {
        receipts,
        pagination: {
          total: count ?? 0,
          limit: query.limit,
          offset: query.offset,
        },
        filters: {
          decision: query.decision ?? null,
          risk_level: query.risk_level ?? null,
          agent_id: query.agent_id ?? null,
          search: query.search ?? null,
          start_date: query.start_date ?? null,
          end_date: query.end_date ?? null,
        },
      };
    }
  );

  /**
   * GET /receipts/:id
   * Get full receipt details
   * Requires: auth + org (viewer+)
   */
  fastify.get<{
    Params: { id: string };
  }>(
    '/:id',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const supabase = request.supabaseUser!;

      const { data, error } = await supabase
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
          approver_id,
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
        .eq('organization_id', orgId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Receipt');
        }
        throw Errors.internal(`Failed to fetch receipt: ${error.message}`);
      }

      // Handle Supabase relations which may be object or array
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

      return {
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
      };
    }
  );

  /**
   * GET /receipts/stats
   * Get receipt statistics for the organization
   * Requires: auth + org (viewer+)
   */
  fastify.get(
    '/stats',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const orgId = getCurrentOrgId(request)!;
      const supabase = request.supabaseUser!;

      // Get counts by decision
      const [totalResult, allowedResult, deniedResult, pendingResult, errorResult] = await Promise.all([
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId),
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('decision', 'allow'),
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('decision', 'deny'),
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('decision', 'pending_approval'),
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('decision', 'error'),
      ]);

      // Get counts by risk level
      const [lowRiskResult, mediumRiskResult, highRiskResult] = await Promise.all([
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('risk_level', 'low'),
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('risk_level', 'medium'),
        supabase
          .from('receipts')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .eq('risk_level', 'high'),
      ]);

      // Get recent activity (last 24 hours)
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count: last24h } = await supabase
        .from('receipts')
        .select('id', { count: 'exact', head: true })
        .eq('organization_id', orgId)
        .gte('created_at', oneDayAgo);

      return {
        stats: {
          total: totalResult.count ?? 0,
          by_decision: {
            allow: allowedResult.count ?? 0,
            deny: deniedResult.count ?? 0,
            pending_approval: pendingResult.count ?? 0,
            error: errorResult.count ?? 0,
          },
          by_risk_level: {
            low: lowRiskResult.count ?? 0,
            medium: mediumRiskResult.count ?? 0,
            high: highRiskResult.count ?? 0,
          },
          last_24_hours: last24h ?? 0,
        },
      };
    }
  );
};

export default receiptsRoutes;
