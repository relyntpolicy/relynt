import { FastifyPluginAsync } from 'fastify';
import { requireAuth, requireOrg, requireRole, getCurrentOrgId } from '../../../plugins/auth.js';
import { Errors } from '../../../lib/errors.js';
import { clearPolicyCache, evaluateRules } from '../../../services/policy.js';
import type { PolicyContent } from '../../../services/policy.js';
import { POLICY_TEMPLATES } from '../../../services/policy-templates.js';
import {
  createPolicySchema,
  updatePolicySchema,
  createPolicyVersionSchema,
  setActivePolicyVersionSchema,
  activatePolicyVersionSchema,
  simulatePolicySchema,
  paginationSchema,
  uuidParamSchema,
} from '../../../schemas/dashboard.js';

/**
 * Map DB version fields to user-facing names
 */
function mapVersionFields(v: {
  id: string;
  version: number;
  is_published: boolean;
  created_at: string;
  content?: Record<string, unknown>;
  created_by?: string | null;
}) {
  return {
    id: v.id,
    version_number: v.version,
    is_active: v.is_published,
    created_at: v.created_at,
    ...(v.content !== undefined ? { content: v.content } : {}),
    ...(v.created_by !== undefined ? { created_by: v.created_by } : {}),
  };
}

/**
 * Policy management routes
 * Base path: /v1/dashboard/policies
 */
const policiesRoutes: FastifyPluginAsync = async (fastify) => {
  /**
   * GET /policies
   * List all policies for current organization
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
        .from('policies')
        .select(`
          id, name, description, is_active, created_at, updated_at,
          policy_versions (
            id, version, is_published, created_at
          )
        `, { count: 'exact' })
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw Errors.internal(`Failed to fetch policies: ${error.message}`);
      }

      // Transform to include active version info
      const policies = (data ?? []).map((policy) => {
        const versions = policy.policy_versions as Array<{
          id: string;
          version: number;
          is_published: boolean;
          created_at: string;
        }> | null;

        const activeVersion = versions?.find((v) => v.is_published);
        const latestVersion = versions?.sort((a, b) => b.version - a.version)[0];

        return {
          id: policy.id,
          name: policy.name,
          description: policy.description,
          is_active: policy.is_active,
          created_at: policy.created_at,
          updated_at: policy.updated_at,
          active_version: activeVersion?.version ?? null,
          latest_version: latestVersion?.version ?? null,
          version_count: versions?.length ?? 0,
        };
      });

      return {
        policies,
        pagination: {
          total: count ?? 0,
          limit: query.limit,
          offset: query.offset,
        },
      };
    }
  );

  /**
   * GET /policies/templates
   * Returns built-in policy templates
   * Requires: auth + org (viewer+)
   */
  fastify.get(
    '/templates',
    { preHandler: [requireAuth, requireOrg] },
    async (_request, _reply) => {
      return {
        templates: POLICY_TEMPLATES.map((t) => ({
          id: t.id,
          name: t.name,
          description: t.description,
          content: t.content,
        })),
      };
    }
  );

  /**
   * GET /policies/:id
   * Get policy with all versions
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
        .from('policies')
        .select(`
          id, name, description, is_active, created_at, updated_at,
          policy_versions (
            id, version, content, is_published, created_by, created_at
          )
        `)
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Policy');
        }
        throw Errors.internal(`Failed to fetch policy: ${error.message}`);
      }

      // Sort versions by version number descending
      const versions = data.policy_versions as Array<{
        id: string;
        version: number;
        content: Record<string, unknown>;
        is_published: boolean;
        created_by: string | null;
        created_at: string;
      }> | null;

      const sortedVersions = (versions?.sort((a, b) => b.version - a.version) ?? []).map(mapVersionFields);
      const activeVersion = sortedVersions.find((v) => v.is_active) ?? null;

      return {
        policy: {
          id: data.id,
          name: data.name,
          description: data.description,
          is_active: data.is_active,
          created_at: data.created_at,
          updated_at: data.updated_at,
          versions: sortedVersions,
          active_version: activeVersion,
        },
      };
    }
  );

  /**
   * POST /policies
   * Create a new policy
   * Requires: auth + org + admin role
   */
  fastify.post(
    '/',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const orgId = getCurrentOrgId(request)!;
      const body = createPolicySchema.parse(request.body);
      const supabase = request.supabaseUser!;

      const { data, error } = await supabase
        .from('policies')
        .insert({
          organization_id: orgId,
          name: body.name,
          description: body.description,
        })
        .select('id, name, description, is_active, created_at, updated_at')
        .single();

      if (error) {
        throw Errors.internal(`Failed to create policy: ${error.message}`);
      }

      return _reply.status(201).send({ policy: data });
    }
  );

  /**
   * PATCH /policies/:id
   * Update policy metadata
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
      const body = updatePolicySchema.parse(request.body);
      const supabase = request.supabaseUser!;

      if (Object.keys(body).length === 0) {
        throw Errors.badRequest('No fields to update');
      }

      const { data, error } = await supabase
        .from('policies')
        .update(body)
        .eq('id', id)
        .eq('organization_id', orgId)
        .select('id, name, description, is_active, created_at, updated_at')
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Policy');
        }
        throw Errors.internal(`Failed to update policy: ${error.message}`);
      }

      return { policy: data };
    }
  );

  /**
   * GET /policies/:id/versions
   * List all versions for a policy (paginated)
   * Requires: auth + org (viewer+)
   */
  fastify.get<{
    Params: { id: string };
    Querystring: { limit?: number; offset?: number };
  }>(
    '/:id/versions',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const query = paginationSchema.parse(request.query);
      const supabase = request.supabaseUser!;

      // Verify policy belongs to org
      const { data: policy, error: policyError } = await supabase
        .from('policies')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (policyError || !policy) {
        throw Errors.notFound('Policy');
      }

      const { data, error, count } = await supabase
        .from('policy_versions')
        .select('id, version, content, is_published, created_by, created_at', { count: 'exact' })
        .eq('policy_id', id)
        .order('version', { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw Errors.internal(`Failed to fetch policy versions: ${error.message}`);
      }

      return {
        versions: (data ?? []).map(mapVersionFields),
        pagination: {
          total: count ?? 0,
          limit: query.limit,
          offset: query.offset,
        },
      };
    }
  );

  /**
   * POST /policies/:id/versions
   * Create a new policy version
   * Requires: auth + org + admin role
   */
  fastify.post<{
    Params: { id: string };
  }>(
    '/:id/versions',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const userId = request.auth!.userId;
      const body = createPolicyVersionSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      // Verify policy exists and get latest version
      const { data: policy, error: policyError } = await supabase
        .from('policies')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (policyError || !policy) {
        throw Errors.notFound('Policy');
      }

      // Get latest version number
      const { data: latestVersion } = await supabase
        .from('policy_versions')
        .select('version')
        .eq('policy_id', id)
        .order('version', { ascending: false })
        .limit(1)
        .single();

      const newVersionNumber = (latestVersion?.version ?? 0) + 1;

      // Create new version
      const { data: version, error: versionError } = await supabase
        .from('policy_versions')
        .insert({
          policy_id: id,
          organization_id: orgId,
          version: newVersionNumber,
          content: body.content,
          is_published: false,
          created_by: userId,
        })
        .select('id, version, content, is_published, created_by, created_at')
        .single();

      if (versionError) {
        throw Errors.internal(`Failed to create policy version: ${versionError.message}`);
      }

      return _reply.status(201).send({
        version: mapVersionFields(version),
        message: `Version ${newVersionNumber} created. Use POST /policies/${id}/activate to publish.`,
      });
    }
  );

  /**
   * PUT /policies/:id/active-version
   * Set the active (published) policy version
   * Requires: auth + org + admin role
   */
  fastify.put<{
    Params: { id: string };
  }>(
    '/:id/active-version',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const body = setActivePolicyVersionSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      // Verify policy exists
      const { data: policy, error: policyError } = await supabase
        .from('policies')
        .select('id')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (policyError || !policy) {
        throw Errors.notFound('Policy');
      }

      // Verify version exists and belongs to this policy
      const { data: version, error: versionError } = await supabase
        .from('policy_versions')
        .select('id, version')
        .eq('id', body.version_id)
        .eq('policy_id', id)
        .single();

      if (versionError || !version) {
        throw Errors.notFound('Policy version');
      }

      // Unpublish all versions for this policy
      const { error: unpublishError } = await supabase
        .from('policy_versions')
        .update({ is_published: false })
        .eq('policy_id', id)
        .eq('organization_id', orgId);

      if (unpublishError) {
        throw Errors.internal(`Failed to unpublish versions: ${unpublishError.message}`);
      }

      // Publish the selected version
      const { data: publishedVersion, error: publishError } = await supabase
        .from('policy_versions')
        .update({ is_published: true })
        .eq('id', body.version_id)
        .eq('organization_id', orgId)
        .select('id, version, is_published, created_at')
        .single();

      if (publishError) {
        throw Errors.internal(`Failed to publish version: ${publishError.message}`);
      }

      clearPolicyCache();

      return {
        active_version: mapVersionFields(publishedVersion),
        message: `Version ${publishedVersion.version} is now active`,
      };
    }
  );

  /**
   * POST /policies/:id/activate
   * Activate a specific policy version (alias for PUT /:id/active-version)
   * Requires: auth + org + admin role
   */
  fastify.post<{
    Params: { id: string };
  }>(
    '/:id/activate',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const body = activatePolicyVersionSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      // Verify policy exists
      const { data: policy, error: policyError } = await supabase
        .from('policies')
        .select('id')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (policyError || !policy) {
        throw Errors.notFound('Policy');
      }

      // Verify version exists and belongs to this policy
      const { data: version, error: versionError } = await supabase
        .from('policy_versions')
        .select('id, version')
        .eq('id', body.policy_version_id)
        .eq('policy_id', id)
        .single();

      if (versionError || !version) {
        throw Errors.notFound('Policy version');
      }

      // Unpublish all versions for this policy
      const { error: unpublishError } = await supabase
        .from('policy_versions')
        .update({ is_published: false })
        .eq('policy_id', id)
        .eq('organization_id', orgId);

      if (unpublishError) {
        throw Errors.internal(`Failed to unpublish versions: ${unpublishError.message}`);
      }

      // Publish the selected version
      const { data: publishedVersion, error: publishError } = await supabase
        .from('policy_versions')
        .update({ is_published: true })
        .eq('id', body.policy_version_id)
        .eq('organization_id', orgId)
        .select('id, version, is_published, created_at')
        .single();

      if (publishError) {
        throw Errors.internal(`Failed to publish version: ${publishError.message}`);
      }

      clearPolicyCache();

      return {
        active_version: mapVersionFields(publishedVersion),
        message: `Version ${publishedVersion.version} is now active`,
      };
    }
  );

  /**
   * POST /policies/:id/simulate
   * Simulate a policy evaluation without side effects
   * Requires: auth + org (viewer+)
   */
  fastify.post<{
    Params: { id: string };
  }>(
    '/:id/simulate',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const body = simulatePolicySchema.parse(request.body);
      const supabase = request.supabaseUser!;

      // Verify policy belongs to org
      const { data: policy, error: policyError } = await supabase
        .from('policies')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (policyError || !policy) {
        throw Errors.notFound('Policy');
      }

      // Load the specified version or the active version
      let versionQuery = supabase
        .from('policy_versions')
        .select('id, version, content')
        .eq('policy_id', id);

      if (body.version_id) {
        versionQuery = versionQuery.eq('id', body.version_id);
      } else {
        versionQuery = versionQuery.eq('is_published', true);
      }

      const { data: version, error: versionError } = await versionQuery
        .order('version', { ascending: false })
        .limit(1)
        .single();

      if (versionError || !version) {
        throw Errors.notFound('No active policy version found');
      }

      const content = version.content as PolicyContent;
      const result = evaluateRules(
        content,
        {
          action: body.action,
          resource: body.resource,
          payload: body.payload,
        },
        `v${version.version}`,
        id
      );

      return {
        simulation: true,
        result: {
          decision: result.decision,
          risk_level: result.riskLevel,
          requires_approval: result.requiresApproval,
          reason: result.reason,
          policy_version: result.policyVersion,
        },
      };
    }
  );

  /**
   * GET /policies/:id/versions/:versionId
   * Get a specific policy version with full content
   * Requires: auth + org (viewer+)
   */
  fastify.get<{
    Params: { id: string; versionId: string };
  }>(
    '/:id/versions/:versionId',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse({ id: request.params.id });
      const { id: versionId } = uuidParamSchema.parse({ id: request.params.versionId });
      const orgId = getCurrentOrgId(request)!;
      const supabase = request.supabaseUser!;

      // Verify policy belongs to org
      const { data: policy, error: policyError } = await supabase
        .from('policies')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (policyError || !policy) {
        throw Errors.notFound('Policy');
      }

      // Get version
      const { data: version, error: versionError } = await supabase
        .from('policy_versions')
        .select('id, version, content, is_published, created_by, created_at')
        .eq('id', versionId)
        .eq('policy_id', id)
        .single();

      if (versionError || !version) {
        throw Errors.notFound('Policy version');
      }

      return {
        policy: { id: policy.id, name: policy.name },
        version: mapVersionFields(version),
      };
    }
  );
};

export default policiesRoutes;
