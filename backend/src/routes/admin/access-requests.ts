import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../../lib/supabase.js';
import { requireAuth, requireRelyntAdmin } from '../../plugins/auth.js';
import { Errors } from '../../lib/errors.js';
import { sendAccessApprovedEmail, sendAccessDeniedEmail } from '../../services/email.js';
import { config } from '../../config.js';

export async function adminAccessRequestRoutes(fastify: FastifyInstance) {
  // All routes require Relynt admin
  fastify.addHook('preHandler', requireAuth);
  fastify.addHook('preHandler', requireRelyntAdmin);

  // GET /admin/access-requests
  fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const schema = z.object({
      status: z.enum(['all', 'pending', 'approved', 'denied']).default('all'),
      limit: z.coerce.number().min(1).max(100).default(50),
      offset: z.coerce.number().min(0).default(0),
    });

    const query = schema.parse(request.query ?? {});

    let q = supabaseAdmin
      .from('access_requests')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(query.offset, query.offset + query.limit - 1);

    if (query.status !== 'all') {
      q = q.eq('status', query.status);
    }

    const { data, error, count } = await q;

    if (error) {
      fastify.log.error({ error }, 'Failed to fetch access requests');
      throw Errors.internal('Failed to fetch access requests');
    }

    // Get pending count for badge
    const { count: pendingCount } = await supabaseAdmin
      .from('access_requests')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    return reply.status(200).send({
      access_requests: data ?? [],
      pending_count: pendingCount ?? 0,
      pagination: {
        total: count ?? 0,
        limit: query.limit,
        offset: query.offset,
      },
    });
  });

  // GET /admin/access-requests/:id
  fastify.get<{ Params: { id: string } }>('/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    const { data, error } = await supabaseAdmin
      .from('access_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw Errors.notFound('Access request');
    }

    return reply.status(200).send({ access_request: data });
  });

  // POST /admin/access-requests/:id/approve
  fastify.post<{ Params: { id: string } }>('/:id/approve', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = z.object({
      review_notes: z.string().max(500).optional(),
    }).parse(request.body ?? {});

    const { data: ar, error: fetchError } = await supabaseAdmin
      .from('access_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !ar) {
      throw Errors.notFound('Access request');
    }

    if (ar.status !== 'pending') {
      throw Errors.conflict(`Access request is already ${ar.status}`);
    }

    const { error: updateError } = await supabaseAdmin
      .from('access_requests')
      .update({
        status: 'approved',
        reviewed_by: request.auth!.userId,
        reviewed_at: new Date().toISOString(),
        review_notes: body.review_notes ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateError) {
      fastify.log.error({ error: updateError }, 'Failed to approve access request');
      throw Errors.internal('Failed to approve request');
    }

    // Send approval email
    const signupUrl = `${config.FRONTEND_URL}/signup?email=${encodeURIComponent(ar.email)}`;
    const emailSent = await sendAccessApprovedEmail(ar.email, ar.company_name, signupUrl);

    fastify.log.info({
      requestId: id,
      email: ar.email,
      emailSent,
    }, 'Access request approved');

    return reply.status(200).send({
      success: true,
      email_sent: emailSent,
      message: emailSent
        ? `Approved. Invitation email sent to ${ar.email}.`
        : `Approved. Email sending not configured — share the signup link manually: ${signupUrl}`,
      signup_url: signupUrl,
    });
  });

  // POST /admin/access-requests/:id/deny
  fastify.post<{ Params: { id: string } }>('/:id/deny', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = z.object({
      review_notes: z.string().max(500).optional(),
      send_email: z.boolean().default(false),
    }).parse(request.body ?? {});

    const { data: ar, error: fetchError } = await supabaseAdmin
      .from('access_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !ar) {
      throw Errors.notFound('Access request');
    }

    if (ar.status !== 'pending') {
      throw Errors.conflict(`Access request is already ${ar.status}`);
    }

    const { error: updateError } = await supabaseAdmin
      .from('access_requests')
      .update({
        status: 'denied',
        reviewed_by: request.auth!.userId,
        reviewed_at: new Date().toISOString(),
        review_notes: body.review_notes ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateError) {
      fastify.log.error({ error: updateError }, 'Failed to deny access request');
      throw Errors.internal('Failed to deny request');
    }

    let emailSent = false;
    if (body.send_email) {
      emailSent = await sendAccessDeniedEmail(ar.email, body.review_notes);
    }

    fastify.log.info({ requestId: id, email: ar.email }, 'Access request denied');

    return reply.status(200).send({
      success: true,
      email_sent: emailSent,
    });
  });
}
