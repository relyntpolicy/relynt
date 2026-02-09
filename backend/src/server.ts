import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { config } from './config.js';
import rawBodyPlugin from './plugins/raw-body.js';
import requestIdPlugin from './plugins/request-id.js';
import authPlugin from './plugins/auth.js';
import errorHandlerPlugin from './plugins/error-handler.js';
import { agentToolCallRoutes } from './routes/v1/agent-tool-call.js';
import { receiptsRoutes } from './routes/v1/receipts.js';
import { slackRoutes } from './routes/v1/slack.js';
import { slackOAuthRoutes } from './routes/v1/slack-oauth.js';
import { healthRoutes } from './routes/health.js';
import dashboardRoutesV1 from './routes/v1/dashboard/index.js';
import { internalRoutes } from './routes/internal/index.js';
import { authRoutes } from './routes/v1/auth.js';
import { accessRequestRoutes } from './routes/v1/access-requests.js';
import { adminRoutes } from './routes/admin/index.js';

export interface BuildServerOptions {
  logger?: boolean;
}

/**
 * Build and configure the Fastify server
 */
export async function buildServer(options: BuildServerOptions = {}): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: options.logger ?? {
      level: config.LOG_LEVEL,
      ...(config.NODE_ENV === 'development' && {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }),
    },
    requestIdHeader: 'x-request-id',
    genReqId: () => crypto.randomUUID(),
  });

  // Register CORS - must be first
  await fastify.register(cors, {
    origin: true, // Allow all origins in dev (configure properly for production)
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Key', 'X-Organization-Id', 'X-Request-Id', 'Idempotency-Key'],
  });

  // Register content type parsers (includes raw body capture for Slack)
  await fastify.register(rawBodyPlugin);

  // Register plugins in order
  await fastify.register(requestIdPlugin);
  await fastify.register(authPlugin);
  await fastify.register(errorHandlerPlugin);

  // Register routes
  await fastify.register(healthRoutes);
  await fastify.register(authRoutes);
  await fastify.register(accessRequestRoutes);
  await fastify.register(agentToolCallRoutes);
  await fastify.register(receiptsRoutes);
  await fastify.register(slackRoutes);
  await fastify.register(slackOAuthRoutes);

  // Dashboard API routes (authenticated) under /v1
  await fastify.register(dashboardRoutesV1, { prefix: '/v1/dashboard' });

  // Admin API routes (requires is_relynt_admin)
  await fastify.register(adminRoutes, { prefix: '/admin' });

  // Internal admin routes (protected by X-Admin-Key)
  await fastify.register(internalRoutes);

  return fastify;
}

/**
 * Graceful shutdown handler
 */
export function setupGracefulShutdown(server: FastifyInstance) {
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];

  for (const signal of signals) {
    process.on(signal, async () => {
      server.log.info(`Received ${signal}, shutting down gracefully...`);

      try {
        await server.close();
        server.log.info('Server closed');
        process.exit(0);
      } catch (err) {
        server.log.error(err, 'Error during shutdown');
        process.exit(1);
      }
    });
  }
}
