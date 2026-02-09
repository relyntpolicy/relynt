import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import crypto from 'node:crypto';
import { isSlackOAuthEnabled, getSlackOAuthConfig, config } from '../../config.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { verifySupabaseToken } from '../../lib/supabase.js';
import { Errors } from '../../lib/errors.js';

/**
 * In-memory CSRF nonce store.
 * Maps nonce -> { organizationId, userId, expiresAt }
 * Short-lived (10 minutes). Cleaned up on access.
 */
const oauthNonces = new Map<
  string,
  { organizationId: string; userId: string; expiresAt: number }
>();

const NONCE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function cleanExpiredNonces() {
  const now = Date.now();
  for (const [key, val] of oauthNonces) {
    if (val.expiresAt < now) {
      oauthNonces.delete(key);
    }
  }
}

/**
 * Slack OAuth scopes needed for posting messages and interactive buttons.
 */
const SLACK_BOT_SCOPES = [
  'chat:write',
  'chat:write.public',
  'channels:read',
  'groups:read',
  'im:read',
  'mpim:read',
].join(',');

/**
 * Role hierarchy for checking admin access.
 */
const ADMIN_ROLES = new Set(['owner', 'admin']);

export async function slackOAuthRoutes(fastify: FastifyInstance) {
  if (!isSlackOAuthEnabled()) {
    fastify.log.warn('Slack OAuth not configured (SLACK_CLIENT_ID / SLACK_CLIENT_SECRET missing), OAuth routes disabled');
  }

  /**
   * GET /v1/slack/oauth/start
   *
   * Initiates Slack OAuth flow for the current user's organization.
   * Requires owner/admin role.
   *
   * Because this is a browser redirect (window.location.href), standard
   * Authorization headers cannot be sent. Instead, the JWT and org ID are
   * passed as query parameters: ?token=<jwt>&org=<org_id>
   *
   * Redirects the browser to Slack's authorize URL.
   */
  fastify.get(
    '/v1/slack/oauth/start',
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!isSlackOAuthEnabled()) {
        throw Errors.serviceUnavailable('Slack OAuth is not configured');
      }

      const query = request.query as { token?: string; org?: string };

      // Authenticate via query param (browser redirect can't send headers)
      const token = query.token || request.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        throw Errors.unauthorized('Authentication required. Provide ?token=<jwt>');
      }

      const user = await verifySupabaseToken(token);
      if (!user) {
        throw Errors.unauthorized('Invalid or expired token');
      }

      // Resolve org and verify admin role
      const orgId = query.org || (request.headers['x-organization-id'] as string | undefined);
      if (!orgId) {
        throw Errors.badRequest('Organization ID required. Provide ?org=<org_id>');
      }

      const { data: membership } = await supabaseAdmin
        .from('memberships')
        .select('role')
        .eq('user_id', user.sub)
        .eq('organization_id', orgId)
        .maybeSingle();

      if (!membership || !ADMIN_ROLES.has(membership.role)) {
        throw Errors.forbidden('Admin or owner role required to connect Slack');
      }

      const oauthConfig = getSlackOAuthConfig();

      // Generate CSRF nonce
      const nonce = crypto.randomBytes(32).toString('hex');
      cleanExpiredNonces();
      oauthNonces.set(nonce, {
        organizationId: orgId,
        userId: user.sub,
        expiresAt: Date.now() + NONCE_TTL_MS,
      });

      // Encode state as base64 JSON: { nonce, org_id }
      const state = Buffer.from(
        JSON.stringify({ nonce, org_id: orgId })
      ).toString('base64url');

      // Build Slack authorize URL
      const redirectUri =
        oauthConfig.redirectUri ??
        `${request.protocol}://${request.hostname}/v1/slack/oauth/callback`;

      const slackUrl = new URL('https://slack.com/oauth/v2/authorize');
      slackUrl.searchParams.set('client_id', oauthConfig.clientId);
      slackUrl.searchParams.set('scope', SLACK_BOT_SCOPES);
      slackUrl.searchParams.set('redirect_uri', redirectUri);
      slackUrl.searchParams.set('state', state);

      return reply.redirect(slackUrl.toString());
    }
  );

  /**
   * GET /v1/slack/oauth/callback
   *
   * Slack redirects here after the user authorizes the app.
   * Exchanges the code for a bot token, stores it encrypted, and redirects
   * the user back to the frontend Slack settings page.
   */
  fastify.get(
    '/v1/slack/oauth/callback',
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!isSlackOAuthEnabled()) {
        throw Errors.serviceUnavailable('Slack OAuth is not configured');
      }

      const query = request.query as {
        code?: string;
        state?: string;
        error?: string;
      };

      // Handle Slack-side errors (user denied, etc.)
      if (query.error) {
        fastify.log.warn({ error: query.error }, 'Slack OAuth denied by user');
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=${encodeURIComponent(query.error)}`
        );
      }

      if (!query.code || !query.state) {
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=missing_params`
        );
      }

      // Decode and verify state
      let stateData: { nonce?: string; org_id?: string };
      try {
        stateData = JSON.parse(
          Buffer.from(query.state, 'base64url').toString('utf-8')
        );
      } catch {
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=invalid_state`
        );
      }

      if (!stateData.nonce || !stateData.org_id) {
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=invalid_state`
        );
      }

      // Verify CSRF nonce
      cleanExpiredNonces();
      const nonceData = oauthNonces.get(stateData.nonce);
      if (!nonceData) {
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=expired_state`
        );
      }

      if (nonceData.organizationId !== stateData.org_id) {
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=org_mismatch`
        );
      }

      // Consume the nonce (one-time use)
      oauthNonces.delete(stateData.nonce);

      // Exchange code for token
      const oauthConfig = getSlackOAuthConfig();
      const redirectUri =
        oauthConfig.redirectUri ??
        `${request.protocol}://${request.hostname}/v1/slack/oauth/callback`;

      let tokenResponse: SlackOAuthV2Response;
      try {
        const res = await fetch('https://slack.com/api/oauth.v2.access', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: oauthConfig.clientId,
            client_secret: oauthConfig.clientSecret,
            code: query.code,
            redirect_uri: redirectUri,
          }),
        });
        tokenResponse = (await res.json()) as SlackOAuthV2Response;
      } catch (err) {
        fastify.log.error({ err }, 'Failed to exchange Slack OAuth code');
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=token_exchange_failed`
        );
      }

      if (!tokenResponse.ok || !tokenResponse.access_token) {
        fastify.log.error(
          { error: tokenResponse.error },
          'Slack oauth.v2.access returned error'
        );
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=slack_error`
        );
      }

      // Store encrypted token via the RPC function (uses service role)
      const encryptionKey = config.SECRETS_ENCRYPTION_KEY;
      if (!encryptionKey) {
        fastify.log.error('SECRETS_ENCRYPTION_KEY not set, cannot store Slack token');
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=server_config`
        );
      }

      const { error: rpcError } = await supabaseAdmin.rpc(
        'upsert_slack_installation',
        {
          p_organization_id: stateData.org_id,
          p_slack_team_id: tokenResponse.team?.id ?? 'unknown',
          p_slack_team_name: tokenResponse.team?.name ?? null,
          p_slack_bot_user_id: tokenResponse.bot_user_id ?? null,
          p_slack_bot_token: tokenResponse.access_token,
          p_encryption_key: encryptionKey,
        }
      );

      if (rpcError) {
        fastify.log.error({ error: rpcError }, 'Failed to store Slack installation');
        return reply.redirect(
          `${config.FRONTEND_URL}/app/settings/slack?error=storage_failed`
        );
      }

      fastify.log.info(
        {
          organizationId: stateData.org_id,
          slackTeamId: tokenResponse.team?.id,
          slackTeamName: tokenResponse.team?.name,
        },
        'Slack OAuth installation stored successfully'
      );

      return reply.redirect(
        `${config.FRONTEND_URL}/app/settings/slack?connected=1`
      );
    }
  );
}

/**
 * Slack oauth.v2.access response shape (relevant fields only).
 */
interface SlackOAuthV2Response {
  ok: boolean;
  error?: string;
  access_token?: string;
  token_type?: string;
  scope?: string;
  bot_user_id?: string;
  app_id?: string;
  team?: {
    id: string;
    name: string;
  };
  enterprise?: {
    id: string;
    name: string;
  } | null;
  authed_user?: {
    id: string;
    scope?: string;
    access_token?: string;
    token_type?: string;
  };
}
