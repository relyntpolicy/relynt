import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { randomUUID } from 'crypto';

declare module 'fastify' {
  interface FastifyRequest {
    requestId: string;
  }
}

/**
 * Request ID plugin
 * Adds a unique request ID to each request for tracing
 * Uses X-Request-ID header if provided, otherwise generates one
 */
const requestIdPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorateRequest('requestId', '');

  fastify.addHook('onRequest', async (request) => {
    const existingId = request.headers['x-request-id'];
    request.requestId = (Array.isArray(existingId) ? existingId[0] : existingId) || randomUUID();
  });

  // Add request ID to response headers
  fastify.addHook('onSend', async (request, reply) => {
    reply.header('X-Request-ID', request.requestId);
  });
};

export default fp(requestIdPlugin, {
  name: 'request-id',
});
