import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import { SupabaseClient } from '@supabase/supabase-js';
import { createUserClient, verifySupabaseToken, supabaseAdmin } from '../lib/supabase.js';
import { Errors } from '../lib/errors.js';
import type { AuthContext, Membership, MembershipRole, OrganizationContext } from '../types/index.js';

/**
 * Extended JWT payload from Supabase
 */
export interface JwtPayload {
  sub: string;
  email?: string;
  role: string;
  aud: string;
  iat: number;
  exp: number;
  iss: string;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}

declare module 'fastify' {
  interface FastifyRequest {
    /**
     * The authenticated user's JWT payload (if authenticated)
     */
    user: JwtPayload | null;

    /**
     * Supabase client scoped to the user's permissions
     * Uses the user's JWT for RLS-protected queries
     */
    supabaseUser: SupabaseClient | null;

    /**
     * The raw JWT token from the Authorization header
     */
    accessToken: string | null;

    /**
     * Full auth context including user and organization
     */
    auth: AuthContext | null;
  }

  interface FastifyInstance {
    /**
     * Decorator to require authentication on a route
     */
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

/**
 * Load user's memberships with organization details
 */
async function loadUserMemberships(userId: string): Promise<Membership[]> {
  const { data, error } = await supabaseAdmin
    .from('memberships')
    .select(`
      id,
      user_id,
      organization_id,
      role,
      created_at,
      updated_at,
      organizations (
        id,
        name,
        slug
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Failed to load memberships: ${error.message}`);
  }

  // Transform the raw data to our Membership type
  // Supabase returns joined relations - handle both single object and array cases
  return (data ?? []).map((row) => {
    const orgs = row.organizations as unknown;
    let organization: { id: string; name: string; slug: string } | undefined;

    if (Array.isArray(orgs) && orgs.length > 0) {
      organization = orgs[0];
    } else if (orgs && typeof orgs === 'object' && !Array.isArray(orgs)) {
      organization = orgs as { id: string; name: string; slug: string };
    }

    return {
      id: row.id as string,
      user_id: row.user_id as string,
      organization_id: row.organization_id as string,
      role: row.role as MembershipRole,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      organization,
    };
  });
}

/**
 * Resolve organization context from memberships
 */
function resolveOrganizationContext(
  memberships: Membership[],
  requestedOrgId: string | undefined
): OrganizationContext | null {
  if (memberships.length === 0) {
    return null;
  }

  let membership: Membership | undefined;

  if (requestedOrgId) {
    // Verify user is a member of the requested org
    membership = memberships.find((m) => m.organization_id === requestedOrgId);
    if (!membership) {
      return null; // User is not a member of the requested org
    }
  } else {
    // Default to first membership (oldest)
    membership = memberships[0];
  }

  if (!membership.organization) {
    return null;
  }

  return {
    organizationId: membership.organization_id,
    organization: membership.organization,
    role: membership.role,
    memberships,
  };
}

/**
 * Authentication plugin
 * - Extracts and verifies JWT from Authorization header
 * - Creates a user-scoped Supabase client for RLS queries
 * - Loads organization context and memberships
 */
const authPlugin: FastifyPluginAsync = async (fastify) => {
  // Decorate request with auth properties
  fastify.decorateRequest('user', null);
  fastify.decorateRequest('supabaseUser', null);
  fastify.decorateRequest('accessToken', null);
  fastify.decorateRequest('auth', null);

  // Hook to parse auth on every request
  fastify.addHook('onRequest', async (request) => {
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return; // No token, leave as unauthenticated
    }

    const token = authHeader.slice(7);
    const payload = await verifySupabaseToken(token);

    if (!payload) {
      return; // Invalid token
    }

    // Set basic auth properties
    request.user = payload as JwtPayload;
    request.accessToken = token;
    request.supabaseUser = createUserClient(token);

    // Initialize auth context
    request.auth = {
      userId: payload.sub,
      email: payload.email,
      org: null,
    };

    // Load memberships and resolve organization context
    try {
      const memberships = await loadUserMemberships(payload.sub);
      const requestedOrgId = request.headers['x-organization-id'] as string | undefined;
      const orgContext = resolveOrganizationContext(memberships, requestedOrgId);

      if (request.auth) {
        request.auth.org = orgContext;
      }
    } catch (err) {
      request.log.error({ err }, 'Failed to load organization context');
      // Continue without org context - some routes may not need it
    }
  });

  // Decorate instance with authenticate helper
  fastify.decorate('authenticate', async (request: FastifyRequest, _reply: FastifyReply) => {
    if (!request.user) {
      throw Errors.unauthorized('Valid authentication token required');
    }
  });
};

export default fp(authPlugin, {
  name: 'auth',
  dependencies: ['request-id'],
});

/**
 * Pre-handler to require authentication
 * Use with route options: { preHandler: [requireAuth] }
 */
export async function requireAuth(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  if (!request.user || !request.auth) {
    throw Errors.unauthorized('Valid authentication token required');
  }
}

/**
 * Pre-handler to require organization context
 * Must be used after requireAuth
 * Use with route options: { preHandler: [requireAuth, requireOrg] }
 */
export async function requireOrg(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  if (!request.auth?.org) {
    const requestedOrgId = request.headers['x-organization-id'];
    if (requestedOrgId) {
      throw Errors.forbidden('You are not a member of the specified organization');
    }
    throw Errors.forbidden('No organization membership found');
  }
}

/**
 * Create a pre-handler that requires a minimum role
 * Roles are hierarchical: owner > admin > viewer
 *
 * @param minRole - Minimum required role
 * @returns Pre-handler function
 *
 * @example
 * // Require at least admin role
 * { preHandler: [requireAuth, requireOrg, requireRole('admin')] }
 */
export function requireRole(minRole: MembershipRole) {
  const roleHierarchy: Record<MembershipRole, number> = {
    viewer: 1,
    admin: 2,
    owner: 3,
  };

  return async function (request: FastifyRequest, _reply: FastifyReply): Promise<void> {
    if (!request.auth?.org) {
      throw Errors.forbidden('Organization context required');
    }

    const userRoleLevel = roleHierarchy[request.auth.org.role];
    const requiredRoleLevel = roleHierarchy[minRole];

    if (userRoleLevel < requiredRoleLevel) {
      throw Errors.forbidden(`This action requires ${minRole} role or higher`);
    }
  };
}

/**
 * Pre-handler that allows unauthenticated requests
 * But still parses token if present
 */
export async function optionalAuth(_request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  // Auth is already parsed in onRequest hook, nothing to do
}

/**
 * Helper to get the current organization ID from request
 * Returns null if no org context
 */
export function getCurrentOrgId(request: FastifyRequest): string | null {
  return request.auth?.org?.organizationId ?? null;
}

/**
 * Helper to check if user has at least the specified role
 */
export function hasRole(request: FastifyRequest, minRole: MembershipRole): boolean {
  if (!request.auth?.org) {
    return false;
  }

  const roleHierarchy: Record<MembershipRole, number> = {
    viewer: 1,
    admin: 2,
    owner: 3,
  };

  return roleHierarchy[request.auth.org.role] >= roleHierarchy[minRole];
}

/**
 * Helper to check if user is a member of a specific organization
 */
export function isMemberOf(request: FastifyRequest, organizationId: string): boolean {
  if (!request.auth?.org) {
    return false;
  }

  return request.auth.org.memberships.some((m) => m.organization_id === organizationId);
}

/**
 * Pre-handler to require Relynt admin (is_relynt_admin = true on profiles)
 * Must be used after requireAuth
 */
export async function requireRelyntAdmin(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  if (!request.auth?.userId) {
    throw Errors.unauthorized('Valid authentication token required');
  }

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('is_relynt_admin')
    .eq('id', request.auth.userId)
    .single();

  if (!profile?.is_relynt_admin) {
    throw Errors.forbidden('Relynt admin access required');
  }
}

/**
 * Check if a user is a Relynt admin (for non-preHandler use)
 */
export async function isRelyntAdmin(userId: string): Promise<boolean> {
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('is_relynt_admin')
    .eq('id', userId)
    .single();

  return !!profile?.is_relynt_admin;
}
