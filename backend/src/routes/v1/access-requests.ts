import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { supabaseAdmin } from '../../lib/supabase.js';
import { Errors } from '../../lib/errors.js';
import { getAdminNotificationEmails } from '../../config.js';
import {
  sendAccessRequestReceivedEmail,
  sendNewAccessRequestNotificationToAdmin,
} from '../../services/email.js';

const createAccessRequestSchema = z.object({
  email: z.string().email(),
  company_name: z.string().min(1).max(100),
  message: z.string().max(1000).optional(),
});

export async function accessRequestRoutes(fastify: FastifyInstance) {
  // POST /v1/access-requests (public)
  fastify.post('/v1/access-requests', async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = createAccessRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      throw Errors.validationError(parseResult.error.flatten());
    }

    const { email, company_name, message } = parseResult.data;

    // Check if request already exists
    const { data: existing } = await supabaseAdmin
      .from('access_requests')
      .select('id, status')
      .eq('email', email)
      .single();

    if (existing) {
      if (existing.status === 'approved') {
        return reply.status(200).send({
          message: 'This email has already been approved. You can sign up now.',
          status: 'approved',
        });
      }
      if (existing.status === 'pending') {
        return reply.status(200).send({
          message: 'We already have your request. We\'ll email you when approved.',
          status: 'pending',
        });
      }
      // If denied, allow re-submission by updating
      await supabaseAdmin
        .from('access_requests')
        .update({
          company_name,
          message,
          status: 'pending',
          reviewed_by: null,
          reviewed_at: null,
          review_notes: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);

      // Notify requester and admins (fire-and-forget; don't block response)
      const adminEmailsResubmit = getAdminNotificationEmails();
      Promise.all([
        sendAccessRequestReceivedEmail(email, company_name),
        sendNewAccessRequestNotificationToAdmin(adminEmailsResubmit, {
          email,
          company_name,
          message: message ?? null,
        }),
      ])
        .then(([requesterOk, adminOk]) => {
          fastify.log.info(
            { email, requesterEmailSent: requesterOk, adminEmailSent: adminOk, adminCount: adminEmailsResubmit.length },
            'Access request emails (resubmit)'
          );
        })
        .catch((err) => fastify.log.warn({ err }, 'Access request notification emails failed'));

      return reply.status(200).send({
        message: 'Your request has been resubmitted. We\'ll email you when approved.',
        status: 'pending',
      });
    }

    // Create new access request
    const { error: insertError } = await supabaseAdmin
      .from('access_requests')
      .insert({
        email,
        company_name,
        message,
      });

    if (insertError) {
      fastify.log.error({ error: insertError }, 'Failed to create access request');
      throw Errors.internal('Failed to submit request. Please try again.');
    }

    fastify.log.info({ email, company_name }, 'Access request submitted');

    // Notify requester and admins (fire-and-forget; don't block response)
    const adminEmails = getAdminNotificationEmails();
    Promise.all([
      sendAccessRequestReceivedEmail(email, company_name),
      sendNewAccessRequestNotificationToAdmin(adminEmails, {
        email,
        company_name,
        message: message ?? null,
      }),
    ])
      .then(([requesterOk, adminOk]) => {
        fastify.log.info(
          { email, requesterEmailSent: requesterOk, adminEmailSent: adminOk, adminCount: adminEmails.length },
          'Access request emails'
        );
      })
      .catch((err) => fastify.log.warn({ err }, 'Access request notification emails failed'));

    return reply.status(201).send({
      message: 'Request submitted successfully. We\'ll email you when approved.',
      status: 'pending',
    });
  });
}
