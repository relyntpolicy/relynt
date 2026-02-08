import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../../lib/supabase.js';
import { requireAuth } from '../../plugins/auth.js';
import { Errors } from '../../lib/errors.js';
import { getAdminWhitelistEmails } from '../../config.js';

// ============================================================================
// Schemas
// ============================================================================

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  company_name: z.string().min(1).max(100),
});

// ============================================================================
// Routes
// ============================================================================

export async function authRoutes(fastify: FastifyInstance) {
  // =========================================================================
  // GET /v1/auth/me
  // Returns the current user's profile and admin status
  // =========================================================================
  fastify.get('/v1/auth/me', {
    preHandler: [requireAuth],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = request.auth!.userId;

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('id, display_name, avatar_url, is_relynt_admin')
      .eq('id', userId)
      .single();

    // Get memberships for workspace info
    const { data: memberships } = await supabaseAdmin
      .from('memberships')
      .select(`
        id,
        role,
        organization_id,
        organizations (
          id, name, slug
        )
      `)
      .eq('user_id', userId);

    const orgs = (memberships ?? []).map((m) => {
      const org = Array.isArray(m.organizations) ? m.organizations[0] : m.organizations;
      return {
        id: m.organization_id,
        role: m.role,
        name: (org as { name: string } | null)?.name ?? null,
        slug: (org as { slug: string } | null)?.slug ?? null,
      };
    });

    return reply.status(200).send({
      user_id: userId,
      email: request.auth!.email,
      display_name: profile?.display_name ?? null,
      avatar_url: profile?.avatar_url ?? null,
      is_relynt_admin: profile?.is_relynt_admin ?? false,
      organizations: orgs,
    });
  });

  // =========================================================================
  // POST /v1/auth/signup
  // Public endpoint: creates a user account after verifying access request
  // =========================================================================
  fastify.post('/v1/auth/signup', async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = signupSchema.safeParse(request.body);
    if (!parseResult.success) {
      throw Errors.validationError(parseResult.error.flatten());
    }

    const { email, password, company_name } = parseResult.data;

    // Check if this email is approved in access_requests
    const { data: accessRequest, error: arError } = await supabaseAdmin
      .from('access_requests')
      .select('id, status, company_name')
      .eq('email', email)
      .single();

    if (arError || !accessRequest) {
      throw Errors.forbidden(
        'This email has not been approved for access. Please request access first.'
      );
    }

    if (accessRequest.status !== 'approved') {
      throw Errors.forbidden(
        accessRequest.status === 'pending'
          ? 'Your access request is still under review. We\'ll email you when approved.'
          : 'Your access request was not approved.'
      );
    }

    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email === email);
    if (existingUser) {
      throw Errors.conflict('An account with this email already exists. Please log in.');
    }

    // Create the Supabase Auth user
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (createError || !newUser.user) {
      fastify.log.error({ error: createError }, 'Failed to create user');
      throw Errors.internal('Failed to create account. Please try again.');
    }

    // Use company_name from access request if provided, otherwise from signup form
    const orgName = company_name || accessRequest.company_name;
    const orgSlug = orgName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Create organization
    const orgId = crypto.randomUUID();
    const { error: orgError } = await supabaseAdmin
      .from('organizations')
      .insert({
        id: orgId,
        name: orgName,
        slug: orgSlug,
      });

    if (orgError) {
      fastify.log.error({ error: orgError }, 'Failed to create organization');
      // Clean up user if org creation failed
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw Errors.internal('Failed to create organization. Please try again.');
    }

    // Create membership (owner)
    const { error: membershipError } = await supabaseAdmin
      .from('memberships')
      .insert({
        user_id: newUser.user.id,
        organization_id: orgId,
        role: 'owner',
      });

    if (membershipError) {
      fastify.log.error({ error: membershipError }, 'Failed to create membership');
    }

    // Update profile display_name
    await supabaseAdmin
      .from('profiles')
      .upsert({
        id: newUser.user.id,
        display_name: email.split('@')[0],
        updated_at: new Date().toISOString(),
      });

    fastify.log.info({
      userId: newUser.user.id,
      orgId,
      email,
    }, 'User signed up via access request flow');

    return reply.status(201).send({
      success: true,
      user_id: newUser.user.id,
      organization_id: orgId,
    });
  });

  // =========================================================================
  // POST /v1/auth/admin-signup
  // Special signup for Relynt employees (validates admin@relyntpolicy.com
  // or checks admin_invites)
  // =========================================================================
  fastify.post('/v1/auth/admin-signup', async (request: FastifyRequest, reply: FastifyReply) => {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(8),
    });

    const parseResult = schema.safeParse(request.body);
    if (!parseResult.success) {
      throw Errors.validationError(parseResult.error.flatten());
    }

    const { email, password } = parseResult.data;

    // Only allow @relyntpolicy.com emails or env-whitelisted emails
    const whitelist = getAdminWhitelistEmails();
    if (!email.endsWith('@relyntpolicy.com') && !whitelist.includes(email.toLowerCase())) {
      throw Errors.forbidden('Admin signup is restricted to Relynt employees.');
    }

    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email === email);
    if (existingUser) {
      throw Errors.conflict('An account with this email already exists. Please log in.');
    }

    // Create the user
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (createError || !newUser.user) {
      fastify.log.error({ error: createError }, 'Failed to create admin user');
      throw Errors.internal('Failed to create account.');
    }

    // Set is_relynt_admin on profile
    await supabaseAdmin
      .from('profiles')
      .upsert({
        id: newUser.user.id,
        display_name: email.split('@')[0],
        is_relynt_admin: true,
        updated_at: new Date().toISOString(),
      });

    fastify.log.info({ userId: newUser.user.id, email }, 'Admin user created');

    return reply.status(201).send({
      success: true,
      user_id: newUser.user.id,
      is_admin: true,
    });
  });
}
