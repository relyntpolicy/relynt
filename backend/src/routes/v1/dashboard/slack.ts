import { FastifyPluginAsync } from 'fastify';
import { requireAuth, requireOrg, requireRole, getCurrentOrgId } from '../../../plugins/auth.js';
import { supabaseAdmin } from '../../../lib/supabase.js';
import { config, isSlackEnabled, isSlackOAuthEnabled } from '../../../config.js';
import { Errors } from '../../../lib/errors.js';

/**
 * Dashboard Slack settings routes
 * Base path: /v1/dashboard/slack
 *
 * All tenants share the global Relynt Slack App (SLACK_BOT_TOKEN).
 * Each tenant configures their own channel and approvals toggle.
 * Per-tenant OAuth installations are supported but not required.
 */
const slackSettingsRoutes: FastifyPluginAsync = async (fastify) => {
  /**
   * GET /v1/dashboard/slack
   * Returns Slack availability and settings for the current org.
   * No secrets are returned.
   * Requires: auth + org (viewer+)
   */
  fastify.get(
    '/',
    { preHandler: [requireAuth, requireOrg] },
    async (request) => {
      const orgId = getCurrentOrgId(request)!;

      // Fetch per-tenant installation and settings in parallel
      const [installResult, settingsResult] = await Promise.all([
        supabaseAdmin
          .from('organization_slack_installations')
          .select('id, slack_team_id, slack_team_name, slack_bot_user_id, installed_at, updated_at')
          .eq('organization_id', orgId)
          .maybeSingle(),
        supabaseAdmin
          .from('organization_slack_settings')
          .select('approvals_enabled, slack_channel_id, slack_channel_name, last_tested_at, updated_at')
          .eq('organization_id', orgId)
          .maybeSingle(),
      ]);

      const installation = installResult.data;
      const settings = settingsResult.data;

      return {
        // Global Relynt Slack App is configured on the server
        slack_available: isSlackEnabled() || !!installation,
        // Per-tenant OAuth installation exists (overrides global token)
        connected: !!installation,
        oauth_enabled: isSlackOAuthEnabled(),
        team: installation
          ? {
              id: installation.slack_team_id,
              name: installation.slack_team_name,
              bot_user_id: installation.slack_bot_user_id,
            }
          : null,
        installed_at: installation?.installed_at ?? null,
        approvals_enabled: settings?.approvals_enabled ?? false,
        channel_id: settings?.slack_channel_id ?? null,
        channel_name: settings?.slack_channel_name ?? null,
        last_tested_at: settings?.last_tested_at ?? null,
      };
    }
  );

  /**
   * PUT /v1/dashboard/slack
   * Update Slack settings (channel, approvals toggle).
   * Allowed when either the global Relynt Slack App is configured
   * or a per-tenant installation exists.
   * Requires: auth + org + admin role
   */
  fastify.put(
    '/',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, reply) => {
      const orgId = getCurrentOrgId(request)!;
      const body = request.body as {
        approvals_enabled?: boolean;
        channel_id?: string;
        channel_name?: string;
      };

      // Check that Slack is available (global app or per-tenant install)
      const { data: installation } = await supabaseAdmin
        .from('organization_slack_installations')
        .select('id')
        .eq('organization_id', orgId)
        .maybeSingle();

      if (!installation && !isSlackEnabled()) {
        throw Errors.badRequest('Slack is not available. The server does not have a Slack bot token configured.');
      }

      // Build update payload (only include provided fields)
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (body.approvals_enabled !== undefined) {
        updates.approvals_enabled = body.approvals_enabled;
      }
      if (body.channel_id !== undefined) {
        updates.slack_channel_id = body.channel_id;
      }
      if (body.channel_name !== undefined) {
        updates.slack_channel_name = body.channel_name;
      }

      // Upsert settings row
      const { error } = await supabaseAdmin
        .from('organization_slack_settings')
        .upsert(
          {
            organization_id: orgId,
            ...updates,
          },
          { onConflict: 'organization_id' }
        );

      if (error) {
        fastify.log.error({ error }, 'Failed to update Slack settings');
        throw Errors.internal('Failed to update Slack settings');
      }

      return reply.status(200).send({ ok: true });
    }
  );

  /**
   * POST /v1/dashboard/slack/test
   * Send a test message to the configured Slack channel.
   * Uses per-tenant bot token if available, otherwise global SLACK_BOT_TOKEN.
   * Requires: auth + org + admin role
   */
  fastify.post(
    '/test',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, reply) => {
      const orgId = getCurrentOrgId(request)!;

      // Fetch settings to get channel
      const { data: settings } = await supabaseAdmin
        .from('organization_slack_settings')
        .select('slack_channel_id, approvals_enabled')
        .eq('organization_id', orgId)
        .maybeSingle();

      if (!settings?.slack_channel_id) {
        throw Errors.badRequest('No Slack channel configured. Set a channel ID first.');
      }

      // Resolve bot token: per-tenant first, then global
      let botToken: string | null = null;

      const encryptionKey = config.SECRETS_ENCRYPTION_KEY;
      if (encryptionKey) {
        const { data: decryptedToken } = await supabaseAdmin.rpc(
          'get_slack_bot_token',
          {
            p_organization_id: orgId,
            p_encryption_key: encryptionKey,
          }
        );
        if (decryptedToken) {
          botToken = decryptedToken;
        }
      }

      // Fall back to global bot token
      if (!botToken && config.SLACK_BOT_TOKEN) {
        botToken = config.SLACK_BOT_TOKEN;
      }

      if (!botToken) {
        throw Errors.internal('No Slack bot token available. Check server configuration.');
      }

      // Post test message
      const orgName = request.auth?.org?.organization.name ?? 'your organization';
      const slackResponse = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${botToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          channel: settings.slack_channel_id,
          text: `Relynt test message from ${orgName}`,
          blocks: [
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*Relynt Gateway*\nThis is a test message from *${orgName}*. If you see this, Slack approvals are connected correctly.`,
              },
            },
          ],
        }),
      });

      const slackResult = (await slackResponse.json()) as {
        ok: boolean;
        error?: string;
      };

      if (!slackResult.ok) {
        fastify.log.error(
          { slackError: slackResult.error },
          'Slack test message failed'
        );
        throw Errors.badRequest(
          `Slack returned an error: ${slackResult.error ?? 'unknown'}. Check that the bot is invited to the channel.`
        );
      }

      // Update last_tested_at
      await supabaseAdmin
        .from('organization_slack_settings')
        .update({ last_tested_at: new Date().toISOString() })
        .eq('organization_id', orgId);

      return reply.status(200).send({ ok: true, message: 'Test message sent successfully' });
    }
  );

  /**
   * DELETE /v1/dashboard/slack
   * Reset Slack settings for the current org.
   * Removes per-tenant installation (if any) and channel settings.
   * Requires: auth + org + admin role
   */
  fastify.delete(
    '/',
    { preHandler: [requireAuth, requireOrg, requireRole('admin')] },
    async (request, reply) => {
      const orgId = getCurrentOrgId(request)!;

      // Delete installation and settings
      await Promise.all([
        supabaseAdmin
          .from('organization_slack_installations')
          .delete()
          .eq('organization_id', orgId),
        supabaseAdmin
          .from('organization_slack_settings')
          .delete()
          .eq('organization_id', orgId),
      ]);

      return reply.status(200).send({ ok: true });
    }
  );
};

export default slackSettingsRoutes;
