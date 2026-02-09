import { z } from 'zod';

/**
 * Environment configuration schema with validation
 * Validates all required values at startup
 */
const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default('0.0.0.0'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  // Supabase (required)
  SUPABASE_URL: z.string().url('SUPABASE_URL must be a valid URL'),
  // Secret key (sb_secret_...) for server-side admin operations - bypasses RLS
  SUPABASE_SECRET_KEY: z.string().min(1, 'SUPABASE_SECRET_KEY is required'),
  // Publishable key (sb_publishable_...) for client-side operations - respects RLS
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1, 'SUPABASE_PUBLISHABLE_KEY is required'),

  // Receipt signing
  RECEIPT_SIGNING_SECRET: z.string().min(32, 'RECEIPT_SIGNING_SECRET must be at least 32 characters'),

  // Connector secrets encryption
  SECRETS_ENCRYPTION_KEY: z.string().min(32, 'SECRETS_ENCRYPTION_KEY must be at least 32 characters').optional(),

  // Slack (optional - only required if approvals are enabled)
  SLACK_BOT_TOKEN: z.string().startsWith('xoxb-').optional(),
  SLACK_SIGNING_SECRET: z.string().min(1).optional(),
  SLACK_CHANNEL_ID: z.string().min(1).optional(),

  // Slack OAuth (for per-tenant Slack app installs)
  SLACK_CLIENT_ID: z.string().min(1).optional(),
  SLACK_CLIENT_SECRET: z.string().min(1).optional(),
  SLACK_REDIRECT_URI: z.string().url().optional(),

  // Internal admin (optional - for manual onboarding)
  RELYNT_INTERNAL_ADMIN_KEY: z.string().min(32, 'RELYNT_INTERNAL_ADMIN_KEY must be at least 32 characters').optional(),

  // Email (optional - Resend for approval notifications)
  RESEND_API_KEY: z.string().startsWith('re_').optional(),
  // Override "from" address (e.g. "Relynt <no-reply@relyntpolicy.com>"). Defaults to that if unset.
  RESEND_FROM_EMAIL: z.string().min(1).optional(),
  // Comma-separated admin emails to notify when a new access request is submitted
  ADMIN_NOTIFICATION_EMAIL: z.string().min(1).optional(),

  // Comma-separated emails allowed to use admin-signup and team invite (beyond @relyntpolicy.com)
  ADMIN_WHITELIST_EMAILS: z.string().min(1).optional(),

  // Frontend URL (for email links)
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
});

// Parse and validate environment variables
function loadConfig() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Invalid environment configuration:');
    for (const issue of result.error.issues) {
      console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }

  return result.data;
}

export const config = loadConfig();
export type Config = z.infer<typeof envSchema>;

/**
 * Check if Slack approvals are enabled
 */
export function isSlackEnabled(): boolean {
  return !!(config.SLACK_BOT_TOKEN && config.SLACK_SIGNING_SECRET && config.SLACK_CHANNEL_ID);
}

/**
 * Get Slack config (throws if not enabled)
 */
export function getSlackConfig() {
  if (!isSlackEnabled()) {
    throw new Error('Slack is not configured. Set SLACK_BOT_TOKEN, SLACK_SIGNING_SECRET, and SLACK_CHANNEL_ID.');
  }
  return {
    botToken: config.SLACK_BOT_TOKEN!,
    signingSecret: config.SLACK_SIGNING_SECRET!,
    channelId: config.SLACK_CHANNEL_ID!,
  };
}

/**
 * Check if internal admin API is enabled
 */
export function isInternalAdminEnabled(): boolean {
  return !!config.RELYNT_INTERNAL_ADMIN_KEY;
}

/**
 * Get internal admin key (throws if not enabled)
 */
export function getInternalAdminKey(): string {
  if (!isInternalAdminEnabled()) {
    throw new Error('Internal admin API is not configured. Set RELYNT_INTERNAL_ADMIN_KEY.');
  }
  return config.RELYNT_INTERNAL_ADMIN_KEY!;
}

/**
 * Get admin emails to notify on new access requests (from ADMIN_NOTIFICATION_EMAIL env).
 * Comma-separated list, trimmed, empty strings filtered out.
 */
/**
 * Get whitelisted admin emails (from ADMIN_WHITELIST_EMAILS env).
 * These emails are allowed to use admin-signup and team invite alongside @relyntpolicy.com.
 */
export function getAdminWhitelistEmails(): string[] {
  const raw = config.ADMIN_WHITELIST_EMAILS;
  if (!raw || !raw.trim()) return [];
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0);
}

export function getAdminNotificationEmails(): string[] {
  const raw = config.ADMIN_NOTIFICATION_EMAIL;
  if (!raw || !raw.trim()) return [];
  return raw
    .split(',')
    .map((e) => e.trim())
    .filter((e) => e.length > 0);
}

/**
 * Check if Slack OAuth (per-tenant install) is configured
 */
export function isSlackOAuthEnabled(): boolean {
  return !!(config.SLACK_CLIENT_ID && config.SLACK_CLIENT_SECRET && config.SLACK_SIGNING_SECRET);
}

/**
 * Get Slack OAuth config (throws if not enabled)
 */
export function getSlackOAuthConfig() {
  if (!isSlackOAuthEnabled()) {
    throw new Error('Slack OAuth is not configured. Set SLACK_CLIENT_ID, SLACK_CLIENT_SECRET, and SLACK_SIGNING_SECRET.');
  }
  return {
    clientId: config.SLACK_CLIENT_ID!,
    clientSecret: config.SLACK_CLIENT_SECRET!,
    signingSecret: config.SLACK_SIGNING_SECRET!,
    redirectUri: config.SLACK_REDIRECT_URI,
  };
}
