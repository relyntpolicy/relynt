import Fastify from 'fastify';
import { agentToolCallRoutes } from './routes/v1/agent-tool-call.js';
import { receiptsRoutes } from './routes/v1/receipts.js';
import { slackRoutes } from './routes/v1/slack.js';

export function buildServer() {
  const fastify = Fastify({
    logger: true,
  });

  // Health check
  fastify.get('/health', async () => ({ status: 'ok' }));

  // Register routes
  fastify.register(agentToolCallRoutes);
  fastify.register(receiptsRoutes);
  fastify.register(slackRoutes);

  return fastify;
}
