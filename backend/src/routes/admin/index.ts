import type { FastifyInstance } from 'fastify';
import { adminAccessRequestRoutes } from './access-requests.js';
import { adminTeamRoutes } from './team.js';

export async function adminRoutes(fastify: FastifyInstance) {
  // Access request management
  await fastify.register(adminAccessRequestRoutes, { prefix: '/access-requests' });

  // Team management
  await fastify.register(adminTeamRoutes, { prefix: '/team' });

  // Tenants management (read-only for v0)
  fastify.get('/tenants', async (request, reply) => {
    const { requireAuth, requireRelyntAdmin } = await import('../../plugins/auth.js');
    await requireAuth(request, reply);
    await requireRelyntAdmin(request, reply);

    const { supabaseAdmin } = await import('../../lib/supabase.js');

    const { data: orgs, error } = await supabaseAdmin
      .from('organizations')
      .select('id, name, slug, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      return reply.status(500).send({ error: 'Failed to fetch tenants' });
    }

    // Enrich with counts
    const enriched = await Promise.all(
      (orgs ?? []).map(async (org) => {
        const [
          { count: agentCount },
          { count: receiptCount },
          { data: memberships },
        ] = await Promise.all([
          supabaseAdmin.from('agents').select('*', { count: 'exact', head: true }).eq('organization_id', org.id),
          supabaseAdmin.from('receipts').select('*', { count: 'exact', head: true }).eq('organization_id', org.id),
          supabaseAdmin.from('memberships').select('user_id, role').eq('organization_id', org.id).eq('role', 'owner'),
        ]);

        // Get owner email
        let ownerEmail: string | null = null;
        if (memberships && memberships.length > 0) {
          const { data: userData } = await supabaseAdmin.auth.admin.getUserById(memberships[0].user_id);
          ownerEmail = userData?.user?.email ?? null;
        }

        return {
          ...org,
          agent_count: agentCount ?? 0,
          receipt_count: receiptCount ?? 0,
          owner_email: ownerEmail,
        };
      })
    );

    return reply.status(200).send({ tenants: enriched });
  });
}
