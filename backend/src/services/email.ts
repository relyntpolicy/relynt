import { Resend } from 'resend';
import { config } from '../config.js';

let resend: Resend | null = null;

function getResend(): Resend | null {
  if (!config.RESEND_API_KEY) return null;
  if (!resend) {
    resend = new Resend(config.RESEND_API_KEY);
  }
  return resend;
}

/** Call at startup to log whether Resend is configured (for production debugging). */
export function isResendConfigured(): boolean {
  return !!config.RESEND_API_KEY;
}

const DEFAULT_FROM_EMAIL = 'Relynt <no-reply@relyntpolicy.com>';

function getFromEmail(): string {
  return config.RESEND_FROM_EMAIL ?? DEFAULT_FROM_EMAIL;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Send confirmation to the requester that we received their access request
 */
export async function sendAccessRequestReceivedEmail(
  to: string,
  companyName: string
): Promise<boolean> {
  const client = getResend();
  if (!client) {
    console.warn('[email] Resend not configured (RESEND_API_KEY missing or invalid). Skipping request-received email to', to);
    return false;
  }

  const { error } = await client.emails.send({
    from: getFromEmail(),
    to,
    subject: "We've received your Relynt access request",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 600; color: #171717; margin-bottom: 8px;">Request received</h1>
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          Thanks for your interest in Relynt. We've received your access request for <strong>${escapeHtml(companyName)}</strong>.
        </p>
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          Our team will review it and email you when your access has been approved. You can then create your account and get started.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0;" />
        <p style="font-size: 12px; color: #a3a3a3;">Relynt &mdash; Authorization for AI agents</p>
      </div>
    `,
  });

  if (error) {
    console.error('[email] Failed to send request-received email:', error);
    return false;
  }

  return true;
}

/**
 * Send notification to admin(s) that a new access request was submitted
 */
export async function sendNewAccessRequestNotificationToAdmin(
  adminEmails: string[],
  request: { email: string; company_name: string; message?: string | null }
): Promise<boolean> {
  if (adminEmails.length === 0) return false;

  const client = getResend();
  if (!client) {
    console.warn('[email] Resend not configured (RESEND_API_KEY missing or invalid). Skipping admin notification.');
    return false;
  }

  const { email, company_name, message } = request;
  const safe = { email: escapeHtml(email), company_name: escapeHtml(company_name) };
  const messageBlock = message
    ? `<p style="font-size: 15px; color: #525252; line-height: 1.6;"><strong>Message:</strong> ${escapeHtml(message)}</p>`
    : '';

  const { error } = await client.emails.send({
    from: getFromEmail(),
    to: adminEmails,
    subject: `New Relynt access request: ${company_name}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 600; color: #171717; margin-bottom: 8px;">New access request</h1>
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          A new access request has been submitted.
        </p>
        <table style="font-size: 14px; color: #525252; border-collapse: collapse;">
          <tr><td style="padding: 6px 12px 6px 0; font-weight: 600;">Company</td><td style="padding: 6px 0;">${safe.company_name}</td></tr>
          <tr><td style="padding: 6px 12px 6px 0; font-weight: 600;">Email</td><td style="padding: 6px 0;">${safe.email}</td></tr>
        </table>
        ${messageBlock}
        <p style="font-size: 14px; color: #737373; margin-top: 24px;">
          Review and approve or deny in the <a href="${config.FRONTEND_URL}/admin">admin dashboard</a>.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0;" />
        <p style="font-size: 12px; color: #a3a3a3;">Relynt &mdash; Authorization for AI agents</p>
      </div>
    `,
  });

  if (error) {
    console.error('[email] Failed to send admin notification:', error);
    return false;
  }

  return true;
}

/**
 * Send approval email to a client whose access request was approved
 */
export async function sendAccessApprovedEmail(
  to: string,
  companyName: string,
  signupUrl: string
): Promise<boolean> {
  const client = getResend();
  if (!client) {
    console.warn('[email] Resend not configured, skipping approval email to', to);
    return false;
  }

  const { error } = await client.emails.send({
    from: getFromEmail(),
    to,
    subject: 'Your Relynt access has been approved',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 600; color: #171717; margin-bottom: 8px;">Welcome to Relynt</h1>
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          Your access request for <strong>${companyName}</strong> has been approved.
        </p>
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          Click the button below to create your account and set up your workspace.
        </p>
        <div style="margin: 32px 0;">
          <a href="${signupUrl}" style="display: inline-block; background: #171717; color: #ffffff; padding: 12px 28px; border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none;">
            Create your account
          </a>
        </div>
        <p style="font-size: 13px; color: #a3a3a3; line-height: 1.5;">
          If you didn't request access to Relynt, you can safely ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0;" />
        <p style="font-size: 12px; color: #a3a3a3;">Relynt &mdash; Authorization for AI agents</p>
      </div>
    `,
  });

  if (error) {
    console.error('[email] Failed to send approval email:', error);
    return false;
  }

  return true;
}

/**
 * Send denial email (optional notification)
 */
export async function sendAccessDeniedEmail(
  to: string,
  reason?: string
): Promise<boolean> {
  const client = getResend();
  if (!client) {
    console.warn('[email] Resend not configured, skipping denial email to', to);
    return false;
  }

  const { error } = await client.emails.send({
    from: getFromEmail(),
    to,
    subject: 'Update on your Relynt access request',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 600; color: #171717; margin-bottom: 8px;">Access Request Update</h1>
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          Thank you for your interest in Relynt. Unfortunately, we're unable to approve your access request at this time.
        </p>
        ${reason ? `<p style="font-size: 15px; color: #525252; line-height: 1.6;"><strong>Note:</strong> ${reason}</p>` : ''}
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          If you believe this was in error, please reach out to us at support@relyntpolicy.com.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0;" />
        <p style="font-size: 12px; color: #a3a3a3;">Relynt &mdash; Authorization for AI agents</p>
      </div>
    `,
  });

  if (error) {
    console.error('[email] Failed to send denial email:', error);
    return false;
  }

  return true;
}

/**
 * Send admin invite email
 */
export async function sendAdminInviteEmail(
  to: string,
  invitedBy: string,
  signupUrl: string
): Promise<boolean> {
  const client = getResend();
  if (!client) {
    console.warn('[email] Resend not configured, skipping invite email to', to);
    return false;
  }

  const { error } = await client.emails.send({
    from: getFromEmail(),
    to,
    subject: "You've been invited to Relynt Admin",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 600; color: #171717; margin-bottom: 8px;">Relynt Admin Invitation</h1>
        <p style="font-size: 15px; color: #525252; line-height: 1.6;">
          <strong>${invitedBy}</strong> has invited you to join the Relynt admin team.
        </p>
        <div style="margin: 32px 0;">
          <a href="${signupUrl}" style="display: inline-block; background: #171717; color: #ffffff; padding: 12px 28px; border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none;">
            Accept invitation
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0;" />
        <p style="font-size: 12px; color: #a3a3a3;">Relynt &mdash; Authorization for AI agents</p>
      </div>
    `,
  });

  if (error) {
    console.error('[email] Failed to send invite email:', error);
    return false;
  }

  return true;
}
