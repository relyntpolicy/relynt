import fp from 'fastify-plugin';
import type { FastifyInstance, FastifyRequest } from 'fastify';

declare module 'fastify' {
  interface FastifyRequest {
    rawBody?: string;
  }
}

/**
 * Plugin to capture raw body for specific routes that need it
 * (e.g., Slack signature verification)
 *
 * Captures raw body for both:
 * - application/x-www-form-urlencoded (Slack interactive messages)
 * - application/json (Slack Events API)
 */
async function rawBodyPlugin(fastify: FastifyInstance) {
  // Add custom content type parser for application/x-www-form-urlencoded
  // that also stores the raw body
  fastify.addContentTypeParser(
    'application/x-www-form-urlencoded',
    { parseAs: 'string' },
    (request: FastifyRequest, body: string, done) => {
      // Store raw body on request for signature verification
      request.rawBody = body;

      // Parse URL-encoded data
      try {
        const parsed = Object.fromEntries(new URLSearchParams(body));
        done(null, parsed);
      } catch (err) {
        done(err as Error, undefined);
      }
    }
  );

  // Remove default JSON parser and add one that captures raw body
  fastify.removeContentTypeParser('application/json');
  fastify.addContentTypeParser(
    'application/json',
    { parseAs: 'string' },
    (request: FastifyRequest, body: string, done) => {
      // Store raw body on request for signature verification
      request.rawBody = body;

      // Parse JSON
      try {
        const parsed = body ? JSON.parse(body) : {};
        done(null, parsed);
      } catch (err) {
        done(err as Error, undefined);
      }
    }
  );
}

export default fp(rawBodyPlugin, {
  name: 'raw-body',
  fastify: '5.x',
});
