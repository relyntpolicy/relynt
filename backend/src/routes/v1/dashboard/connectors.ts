import { FastifyPluginAsync } from 'fastify';
import { requireAuth, requireOrg, requireRole, getCurrentOrgId } from '../../../plugins/auth.js';
import { Errors } from '../../../lib/errors.js';
import { supabaseAdmin } from '../../../lib/supabase.js';
import {
  createConnectorSchema,
  updateConnectorSchema,
  upsertConnectorSecretSchema,
  paginationSchema,
  uuidParamSchema,
} from '../../../schemas/dashboard.js';

/**
 * Connector management routes
 * Base path: /v1/dashboard/connectors
 */
const connectorsRoutes: FastifyPluginAsync = async (fastify) => {
  /**
   * GET /connectors
   * List all connectors for current organization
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
        .from('connectors')
        .select('id, name, type, base_url, config, is_active, created_at, updated_at', { count: 'exact' })
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false })
        .range(query.offset, query.offset + query.limit - 1);

      if (error) {
        throw Errors.internal(`Failed to fetch connectors: ${error.message}`);
      }

      return {
        connectors: data,
        pagination: {
          total: count ?? 0,
          limit: query.limit,
          offset: query.offset,
        },
      };
    }
  );

  /**
   * GET /connectors/:id
   * Get connector details with secrets status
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
        .from('connectors')
        .select('id, name, type, base_url, config, is_active, created_at, updated_at')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Connector');
        }
        throw Errors.internal(`Failed to fetch connector: ${error.message}`);
      }

      // Get secrets status (redacted) using RPC
      const { data: secretsInfo, error: secretsError } = await supabaseAdmin.rpc(
        'get_connector_secrets_info',
        { p_connector_id: id }
      );

      const secrets = secretsError ? [] : (secretsInfo as Array<{
        key_name: string;
        has_value: boolean;
        created_at: string;
        last_rotated_at: string | null;
      }> ?? []);

      return {
        connector: data,
        secrets: secrets.map((s) => ({
          key_name: s.key_name,
          exists: s.has_value,
          created_at: s.created_at,
          last_rotated_at: s.last_rotated_at,
        })),
      };
    }
  );

  /**
   * POST /connectors
   * Create a new connector
   * Requires: auth + org + admin role
   */
  fastify.post(
    '/',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const orgId = getCurrentOrgId(request)!;
      const body = createConnectorSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      const { data, error } = await supabase
        .from('connectors')
        .insert({
          organization_id: orgId,
          name: body.name,
          type: body.type,
          base_url: body.base_url,
          config: body.config,
        })
        .select('id, name, type, base_url, config, is_active, created_at, updated_at')
        .single();

      if (error) {
        throw Errors.internal(`Failed to create connector: ${error.message}`);
      }

      return _reply.status(201).send({ connector: data });
    }
  );

  /**
   * PATCH /connectors/:id
   * Update connector config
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
      const body = updateConnectorSchema.parse(request.body);
      const supabase = request.supabaseUser!;

      if (Object.keys(body).length === 0) {
        throw Errors.badRequest('No fields to update');
      }

      const { data, error } = await supabase
        .from('connectors')
        .update(body)
        .eq('id', id)
        .eq('organization_id', orgId)
        .select('id, name, type, base_url, config, is_active, created_at, updated_at')
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw Errors.notFound('Connector');
        }
        throw Errors.internal(`Failed to update connector: ${error.message}`);
      }

      return { connector: data };
    }
  );

  /**
   * DELETE /connectors/:id
   * Delete a connector
   * Requires: auth + org + owner role
   */
  fastify.delete<{
    Params: { id: string };
  }>(
    '/:id',
    { preHandler: [requireAuth, requireOrg, requireRole('owner')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;
      const supabase = request.supabaseUser!;

      // First delete associated secrets
      await supabase
        .from('connector_secrets')
        .delete()
        .eq('connector_id', id)
        .eq('organization_id', orgId);

      // Then delete the connector
      const { error } = await supabase
        .from('connectors')
        .delete()
        .eq('id', id)
        .eq('organization_id', orgId);

      if (error) {
        throw Errors.internal(`Failed to delete connector: ${error.message}`);
      }

      return _reply.status(204).send();
    }
  );

  /**
   * GET /connectors/:id/secrets
   * Get secrets status for a connector (redacted, no values)
   * Requires: auth + org (viewer+)
   */
  fastify.get<{
    Params: { id: string };
  }>(
    '/:id/secrets',
    { preHandler: [requireAuth, requireOrg] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse(request.params);
      const orgId = getCurrentOrgId(request)!;

      // Verify connector belongs to org
      const { data: connector, error: connectorError } = await request.supabaseUser!
        .from('connectors')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (connectorError || !connector) {
        throw Errors.notFound('Connector');
      }

      // Get secrets info using RPC (service role for security function)
      const { data: secretsInfo, error: secretsError } = await supabaseAdmin.rpc(
        'get_connector_secrets_info',
        { p_connector_id: id }
      );

      if (secretsError) {
        throw Errors.internal(`Failed to fetch secrets info: ${secretsError.message}`);
      }

      const secrets = (secretsInfo as Array<{
        key_name: string;
        has_value: boolean;
        created_at: string;
        last_rotated_at: string | null;
      }> ?? []);

      return {
        connector: { id: connector.id, name: connector.name },
        secrets: secrets.map((s) => ({
          key_name: s.key_name,
          exists: s.has_value,
          created_at: s.created_at,
          last_rotated_at: s.last_rotated_at,
        })),
      };
    }
  );

  /**
   * PUT /connectors/:id/secrets/:keyName
   * Create or rotate a connector secret
   * Requires: auth + org + admin role
   */
  fastify.put<{
    Params: { id: string; keyName: string };
  }>(
    '/:id/secrets/:keyName',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse({ id: request.params.id });
      const keyName = request.params.keyName;
      const orgId = getCurrentOrgId(request)!;
      const body = upsertConnectorSecretSchema.parse({
        key_name: keyName,
        ...(request.body as object),
      });

      // Verify connector belongs to org
      const { data: connector, error: connectorError } = await request.supabaseUser!
        .from('connectors')
        .select('id, name')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (connectorError || !connector) {
        throw Errors.notFound('Connector');
      }

      // Use service role for secret management (encryption)
      const { data, error } = await supabaseAdmin.rpc('upsert_connector_secret', {
        p_connector_id: id,
        p_key_name: body.key_name,
        p_secret_value: body.secret_value,
      });

      if (error) {
        throw Errors.internal(`Failed to upsert secret: ${error.message}`);
      }

      const isNew = (data as { is_new: boolean })?.is_new ?? true;

      return _reply.status(isNew ? 201 : 200).send({
        secret: {
          connector_id: id,
          connector_name: connector.name,
          key_name: body.key_name,
          last_rotated_at: new Date().toISOString(),
        },
        message: isNew ? 'Secret created' : 'Secret rotated',
      });
    }
  );

  /**
   * DELETE /connectors/:id/secrets/:keyName
   * Delete a connector secret
   * Requires: auth + org + admin role
   */
  fastify.delete<{
    Params: { id: string; keyName: string };
  }>(
    '/:id/secrets/:keyName',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, _reply) => {
      const { id } = uuidParamSchema.parse({ id: request.params.id });
      const keyName = request.params.keyName;
      const orgId = getCurrentOrgId(request)!;

      // Verify connector belongs to org
      const { data: connector, error: connectorError } = await request.supabaseUser!
        .from('connectors')
        .select('id')
        .eq('id', id)
        .eq('organization_id', orgId)
        .single();

      if (connectorError || !connector) {
        throw Errors.notFound('Connector');
      }

      // Use service role for secret management
      const { error } = await supabaseAdmin.rpc('delete_connector_secret', {
        p_connector_id: id,
        p_key_name: keyName,
      });

      if (error) {
        throw Errors.internal(`Failed to delete secret: ${error.message}`);
      }

      return _reply.status(204).send();
    }
  );
};

export default connectorsRoutes;
