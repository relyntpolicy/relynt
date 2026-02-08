import { config, isSlackEnabled } from './config.js';
import { isResendConfigured } from './services/email.js';
import { buildServer, setupGracefulShutdown } from './server.js';

async function main() {
  try {
    const server = await buildServer();

    // Setup graceful shutdown
    setupGracefulShutdown(server);

    // Start server
    await server.listen({
      port: config.PORT,
      host: config.HOST,
    });

    server.log.info({
      msg: 'Relynt gateway started',
      env: config.NODE_ENV,
      port: config.PORT,
    });
    if (!isSlackEnabled()) {
      server.log.warn(
        'Slack approval notifications are disabled. Set SLACK_BOT_TOKEN, SLACK_SIGNING_SECRET, and SLACK_CHANNEL_ID in .env to receive approval requests in Slack.'
      );
    }
    if (!isResendConfigured()) {
      server.log.warn(
        'Resend is not configured. Set RESEND_API_KEY (starts with re_) in .env to send access-request and approval emails.'
      );
    } else {
      server.log.info('Resend configured for access-request and approval emails.');
    }
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

main();
