import { FastifyPluginAsync } from 'fastify';
import { requireAuth, requireOrg, requireRole, getCurrentOrgId } from '../../../plugins/auth.js';
import { Errors } from '../../../lib/errors.js';
import { supabaseAdmin } from '../../../lib/supabase.js';
import { evaluatePolicyForAgent } from '../../../services/policy.js';
import { createReceipt } from '../../../services/receipt.js';
import {
  createAgentSchema,
  updateAgentSchema,
  agentStatusSchema,
  rotateCredentialSchema,
  paginationSchema,
  uuidParamSchema,
} from '../../../schemas/dashboard.js';

/**
 * Agent management routes
 * Base path: /v1/dashboard/agents
 */
const agentsRoutes: FastifyPluginAsync = async (fastify) => {
  /**
   * GET /agents
   * List all agents for current organization
   * Requires: auth + org (viewer+)
   */
  fastify.get<{
    Querystring: { limit?: number; offset?: number };
  }>(
    '/',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const orgId = getCurrentOrgId(request)!;
      const query = paginationSchema.parse(request.query);
      const supabase = request.supabaseUser!;

      const { data, error, count } = await supabase
        .from('agents')
        .select('id, name, description, is_active, policy_id, created_at, updated_at', { count: 'exact' })
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw Errors.internal(`Failed to fetch agents: ${error.message}`);
      }

      return {
        agents: data,
        pagination: {
          total: count ?? 0,
          limit: query.limit,
          offset: query.offset,
        },
      };
    }
  );

  /**
   * GET /agents/:id
   * Get single agent details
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
        .from('agents')
        .select(`
          id, name, description, is_active, policy_id, created_at, updated_at,
          policies:policy_id (id, name),
          agent_credentials (
            id, name, is_active, last_used_at, expires_at, created_at, revoked_at
          )
        `)
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Agent');
        }
        throw Errors.internal(`Failed to fetch agent: ${error.message}`);
      }

      return { agent: data };
    }
  );

  /**
   * POST /agents
   * Create a new agent
   * Requires: auth + org + admin role
   */
  fastify.post(
    '/',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const orgId = getCurrentOrgId(request)!;
      const body = createAgentSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      // Validate policy_id belongs to this org if provided
      if (body.policy_id) {
        const { data: policy, error: policyError } = await supabase
          .from('policies')
          .select('id')
          .eq('id', body.policy_id)
          .eq('organization_id', orgId)
          .single();

        if (policyError || !policy) {
          throw Errors.badRequest('Policy not found in this organization');
        }
      }

      const { data, error } = await supabase
        .from('agents')
        .insert({
          organization_id: orgId,
          name: body.name,
          description: body.description,
          ...(body.policy_id !== undefined ? { policy_id: body.policy_id } : {}),
        })
        .select('id, name, description, is_active, policy_id, created_at, updated_at')
        .single();

      if (error) {
        throw Errors.internal(`Failed to create agent: ${error.message}`);
      }

      return _reply.status(201).send({ agent: data });
    }
  );

  /**
   * PATCH /agents/:id
   * Update agent details
   * Requires: auth + org + admin role
   */
  fastify.patch<{
    Params: { id: string };
  }>(
    '/:id',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const body = updateAgentSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      if (Object.keys(body).length === 0) {
        throw Errors.badRequest('No fields to update');
      }

      // Validate policy_id belongs to this org if provided (and not null)
      if (body.policy_id) {
        const { data: policy, error: policyError } = await supabase
          .from('policies')
          .select('id')
          .eq('id', body.policy_id)
          .eq('organization_id', orgId)
          .single();

        if (policyError || !policy) {
          throw Errors.badRequest('Policy not found in this organization');
        }
      }

      const { data, error } = await supabase
        .from('agents')
        .update(body)
        .eq('id', id)
        .eq('organization_id', orgId)
        .select('id, name, description, is_active, policy_id, created_at, updated_at')
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Agent');
        }
        throw Errors.internal(`Failed to update agent: ${error.message}`);
      }

      return { agent: data };
    }
  );

  /**
   * PUT /agents/:id/status
   * Enable or disable an agent
   * Requires: auth + org + admin role
   */
  fastify.put<{
    Params: { id: string };
  }>(
    '/:id/status',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const body = agentStatusSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      const { data, error } = await supabase
        .from('agents')
        .update({ is_active: body.is_active })
        .eq('id', id)
        .eq('organization_id', orgId)
        .select('id, name, is_active, updated_at')
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Agent');
        }
        throw Errors.internal(`Failed to update agent status: ${error.message}`);
      }

      return {
        agent: data,
        message: data.is_active ? 'Agent enabled' : 'Agent disabled',
      };
    }
  );

  /**
   * POST /agents/:id/credentials/rotate
   * Rotate agent credential - returns plaintext secret ONCE
   * Requires: auth + org + admin role
   * Uses service role client for credential functions
   */
  fastify.post<{
    Params: { id: string };
  }>(
    '/:id/credentials/rotate',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const body = rotateCredentialSchema.parse(request.body ?? {});

      // Verify agent belongs to org using user client (RLS)
      const { data: agent, error: agentError } = await request.supabaseUser!
        .from('agents')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (agentError || !agent) {
        throw Errors.notFound('Agent');
      }

      // Calculate expiration if provided
      let expiresAt: string | null = null;
      if (body.expires_in_days) {
        const expDate = new Date();
        expDate.setDate(expDate.getDate() + body.expires_in_days);
        expiresAt = expDate.toISOString();
      }

      // Use service role client for credential rotation (security functions)
      const { data, error } = await supabaseAdmin.rpc('rotate_agent_credential', {
        p_agent_id: id,
        p_credential_name: body.credential_name,
        p_expires_at: expiresAt,
      });

      if (error) {
        throw Errors.internal(`Failed to rotate credential: ${error.message}`);
      }

      const result = data as { credential_id: string; plaintext_secret: string };

      return _reply.status(201).send({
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
    }
  );

  /**
   * DELETE /agents/:id/credentials/:credentialId
   * Revoke an agent credential
   * Requires: auth + org + admin role
   */
  fastify.delete<{
    Params: { id: string; credentialId: string };
  }>(
    '/:id/credentials/:credentialId',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse({ id: request.params.id });
      const { id: credentialId } = uuidParamSchema.parse({ id: request.params.credentialId });
      const orgId = getCurrentOrgId(request)!;

      // Verify agent belongs to org
      const { data: agent, error: agentError } = await request.supabaseUser!
        .from('agents')
        .select('id')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (agentError || !agent) {
        throw Errors.notFound('Agent');
      }

      // Use service role for credential revocation
      const { error } = await supabaseAdmin.rpc('revoke_agent_credential', {
        p_credential_id: credentialId,
      });

      if (error) {
        throw Errors.internal(`Failed to revoke credential: ${error.message}`);
      }

      return _reply.status(204).send();
    }
  );

  /**
   * POST /agents/:id/test-request
   * Sends a test request through the policy engine for the given agent (current org)
   * Requires: auth + org (viewer+)
   */
  fastify.post<{
    Params: { id: string };
    Body?: { idempotency_key?: string };
  }>(
    '/:id/test-request',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, reply) => {
      const { id: agentId } = uuidParamSchema.parse(request.params);
      const body = (request.body || {}) as { idempotency_key?: string };
      const idempotencyKey = body.idempotency_key ?? undefined;
      const orgId = getCurrentOrgId(request)!;

      const { data: agent, error: agentError } = await request.supabaseUser!
        .from('agents')
        .select('id, name, is_active')
        .eq('id', agentId)
        .eq('organization_id', orgId)
        .single();

      if (agentError || !agent) {
        throw Errors.notFound('Agent');
      }

      if (!agent.is_active) {
        throw Errors.badRequest('Agent is not active');
      }

      const testAction = {
        action: 'update_deal',
        resource: 'crm:deal:test',
        payload: { amount: 52000, previous_amount: 50000 },
      };

      const policyResult = await evaluatePolicyForAgent(agentId, orgId, testAction);

      const receipt = await createReceipt({
        organizationId: orgId,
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

      return reply.status(200).send({
        decision: policyResult.decision,
        receipt_id: receipt.id,
        risk_level: policyResult.riskLevel,
        reason: policyResult.reason ?? null,
        policy_version: policyResult.policyVersion,
        idempotency_key: idempotencyKey ?? null,
        timestamp: new Date().toISOString(),
      });
    }
  );
};

export default agentsRoutes;
