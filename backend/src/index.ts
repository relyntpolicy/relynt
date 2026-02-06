import { config, isSlackEnabled } from './config.js';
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
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

main();
