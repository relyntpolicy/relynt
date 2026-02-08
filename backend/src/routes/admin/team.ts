import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../../lib/supabase.js';
import { requireAuth, requireRelyntAdmin } from '../../plugins/auth.js';
import { Errors } from '../../lib/errors.js';
import { sendAdminInviteEmail } from '../../services/email.js';
import { config, getAdminWhitelistEmails } from '../../config.js';

export async function adminTeamRoutes(fastify: FastifyInstance) {
  fastify.addHook('preHandler', requireAuth);
  fastify.addHook('preHandler', requireRelyntAdmin);

  // GET /admin/team — list all Relynt admins
  fastify.get('/', async (_request: FastifyRequest, reply: FastifyReply) => {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, display_name, avatar_url, is_relynt_admin, created_at, updated_at')
      .eq('is_relynt_admin', true)
      .order('created_at', { ascending: true });

    if (error) {
      throw Errors.internal('Failed to fetch team');
    }

    // Enrich with email from auth.users
    const enriched = await Promise.all(
      (data ?? []).map(async (profile) => {
        const { data: userData } = await supabaseAdmin.auth.admin.getUserById(profile.id);
        return {
          ...profile,
          email: userData?.user?.email ?? null,
        };
      })
    );

    return reply.status(200).send({ admins: enriched });
  });

  // POST /admin/team/invite — invite a new Relynt employee
  fastify.post('/invite', async (request: FastifyRequest, reply: FastifyReply) => {
    const schema = z.object({
      email: z.string().email(),
    });

    const { email } = schema.parse(request.body);

    const whitelist = getAdminWhitelistEmails();
    if (!email.endsWith('@relyntpolicy.com') && !whitelist.includes(email.toLowerCase())) {
      throw Errors.badRequest('Can only invite @relyntpolicy.com emails');
    }

    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email === email);

    if (existingUser) {
      // User already exists — just set admin flag
      await supabaseAdmin
        .from('profiles')
        .upsert({
          id: existingUser.id,
          is_relynt_admin: true,
          updated_at: new Date().toISOString(),
        });

      return reply.status(200).send({
        success: true,
        message: `${email} is now a Relynt admin.`,
        already_exists: true,
      });
    }

    // Send invite email (admin-signup creates the auth account for whitelisted emails)
    const signupUrl = `${config.FRONTEND_URL}/admin-signup?email=${encodeURIComponent(email)}`;
    const invitedBy = request.auth!.email ?? 'Relynt Admin';
    const emailSent = await sendAdminInviteEmail(email, invitedBy, signupUrl);

    fastify.log.info({ email, invitedBy }, 'Admin invite sent');

    return reply.status(200).send({
      success: true,
      email_sent: emailSent,
      message: emailSent
        ? `Invite sent to ${email}`
        : `Email not configured. Share signup link: ${signupUrl}`,
      signup_url: signupUrl,
    });
  });

  // DELETE /admin/team/:userId — remove admin access
  fastify.delete<{ Params: { userId: string } }>('/:userId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { userId } = request.params as { userId: string };

    // Don't allow removing yourself
    if (userId === request.auth!.userId) {
      throw Errors.badRequest('You cannot remove your own admin access');
    }

    const { error } = await supabaseAdmin
      .from('profiles')
      .update({
        is_relynt_admin: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      throw Errors.internal('Failed to remove admin access');
    }

    return reply.status(200).send({ success: true });
  });
}
