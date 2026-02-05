import { FastifyPluginAsync } from 'fastify';
import { supabaseAdmin } from '../lib/supabase.js';
import { isSlackEnabled } from '../config.js';

interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  timestamp: string;
  checks: {
    database: HealthCheck;
    slack?: HealthCheck;
  };
}

interface HealthCheck {
  status: 'pass' | 'fail';
  latencyMs?: number;
  message?: string;
}

/**
 * Health check routes
 */
export const healthRoutes: FastifyPluginAsync = async (fastify) => {
  /**
   * Basic health check
   * Returns 200 if server is running
   */
  fastify.get('/health', async (_request, _reply) => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  /**
   * Detailed health check with dependency status
   * Returns 200 if all checks pass, 503 if any fail
   */
  fastify.get('/health/ready', async (request, reply) => {
    const checks: HealthResponse['checks'] = {
      database: await checkDatabase(),
    };

    // Only check Slack if it's configured
    if (isSlackEnabled()) {
      checks.slack = await checkSlack();
    }

    const allHealthy = Object.values(checks).every((c) => c.status === 'pass');

    const response: HealthResponse = {
      status: allHealthy ? 'healthy' : 'unhealthy',
      version: process.env.npm_package_version || '0.1.0',
      timestamp: new Date().toISOString(),
      checks,
    };

    reply.status(allHealthy ? 200 : 503).send(response);
  });

  /**
   * Liveness probe (for Kubernetes)
   * Simple check that the process is running
   */
  fastify.get('/health/live', async () => {
    return { status: 'alive' };
  });
};

/**
 * Check database connectivity
 */
async function checkDatabase(): Promise<HealthCheck> {
  const start = Date.now();

  try {
    const { error } = await supabaseAdmin
      .from('organizations')
      .select('id', { count: 'exact', head: true });

    if (error) {
      return {
        status: 'fail',
        message: error.message,
        latencyMs: Date.now() - start,
      };
    }

    return {
      status: 'pass',
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    return {
      status: 'fail',
      message: err instanceof Error ? err.message : 'Unknown error',
      latencyMs: Date.now() - start,
    };
  }
}

/**
 * Check Slack API connectivity
 */
async function checkSlack(): Promise<HealthCheck> {
  // Placeholder - implement actual Slack API check
  // For now, just return pass if configured
  return {
    status: 'pass',
    message: 'Slack configured',
  };
}
