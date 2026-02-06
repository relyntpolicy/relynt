import Fastify from 'fastify';

// ============================================================================
// Configuration
// ============================================================================

const PORT = parseInt(process.env.PORT || '4000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const API_KEY = process.env.DEMO_TOOL_API_KEY || 'demo-api-key-12345';

// ============================================================================
// Types
// ============================================================================

interface Deal {
  id: string;
  name: string;
  stage: string;
  amount: number;
  owner: string;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// In-Memory Data Store
// ============================================================================

const deals: Map<string, Deal> = new Map();

function seedDeals() {
  const now = new Date().toISOString();

  const seedData: Deal[] = [
    {
      id: '1',
      name: 'Acme Corp Enterprise Deal',
      stage: 'negotiation',
      amount: 50000,
      owner: 'alice@company.com',
      created_at: now,
      updated_at: now,
    },
    {
      id: '2',
      name: 'TechStart Pilot Program',
      stage: 'qualification',
      amount: 15000,
      owner: 'bob@company.com',
      created_at: now,
      updated_at: now,
    },
    {
      id: '3',
      name: 'Global Industries Expansion',
      stage: 'proposal',
      amount: 120000,
      owner: 'carol@company.com',
      created_at: now,
      updated_at: now,
    },
  ];

  for (const deal of seedData) {
    deals.set(deal.id, deal);
  }

  console.log(`[Fake CRM] Seeded ${seedData.length} deals`);
}

// ============================================================================
// Server Setup
// ============================================================================

const fastify = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss',
        ignore: 'pid,hostname',
      },
    },
  },
});

// ============================================================================
// API Key Middleware
// ============================================================================

fastify.addHook('preHandler', async (request, reply) => {
  // Skip auth for health check
  if (request.url === '/health') {
    return;
  }

  const providedKey = request.headers['x-api-key'] || request.headers['authorization']?.replace('Bearer ', '');

  if (!providedKey) {
    return reply.status(401).send({
      error: 'Unauthorized',
      message: 'Missing API key. Provide X-API-Key header or Authorization: Bearer <key>',
    });
  }

  if (providedKey !== API_KEY) {
    return reply.status(403).send({
      error: 'Forbidden',
      message: 'Invalid API key',
    });
  }
});

// ============================================================================
// Routes
// ============================================================================

// Health check (no auth required)
fastify.get('/health', async () => {
  return {
    status: 'ok',
    service: 'fake-crm',
    timestamp: new Date().toISOString(),
    deals_count: deals.size,
  };
});

// List all deals
fastify.get('/deals', async () => {
  return {
    deals: Array.from(deals.values()),
    total: deals.size,
  };
});

// Get single deal
fastify.get<{ Params: { id: string } }>('/deals/:id', async (request, reply) => {
  const { id } = request.params;
  const deal = deals.get(id);

  if (!deal) {
    return reply.status(404).send({
      error: 'Not Found',
      message: `Deal with id '${id}' not found`,
    });
  }

  return deal;
});

// Update deal (POST for compatibility, also support PATCH)
fastify.post<{
  Params: { id: string };
  Body: Partial<Omit<Deal, 'id' | 'created_at' | 'updated_at'>>;
}>('/deals/:id', async (request, reply) => {
  const { id } = request.params;
  const updates = request.body;
  const deal = deals.get(id);

  if (!deal) {
    return reply.status(404).send({
      error: 'Not Found',
      message: `Deal with id '${id}' not found`,
    });
  }

  // Track what changed for the response
  const changes: Record<string, { from: unknown; to: unknown }> = {};

  // Apply updates
  if (updates.name !== undefined && updates.name !== deal.name) {
    changes.name = { from: deal.name, to: updates.name };
    deal.name = updates.name;
  }
  if (updates.stage !== undefined && updates.stage !== deal.stage) {
    changes.stage = { from: deal.stage, to: updates.stage };
    deal.stage = updates.stage;
  }
  if (updates.amount !== undefined && updates.amount !== deal.amount) {
    changes.amount = { from: deal.amount, to: updates.amount };
    deal.amount = updates.amount;
  }
  if (updates.owner !== undefined && updates.owner !== deal.owner) {
    changes.owner = { from: deal.owner, to: updates.owner };
    deal.owner = updates.owner;
  }

  deal.updated_at = new Date().toISOString();

  // Log the update
  request.log.info({
    deal_id: id,
    changes,
  }, 'Deal updated');

  return {
    success: true,
    deal,
    changes,
  };
});

// PATCH is an alias for POST
fastify.patch<{
  Params: { id: string };
  Body: Partial<Omit<Deal, 'id' | 'created_at' | 'updated_at'>>;
}>('/deals/:id', async (request, reply) => {
  // Delegate to POST handler
  const { id } = request.params;
  const updates = request.body;
  const deal = deals.get(id);

  if (!deal) {
    return reply.status(404).send({
      error: 'Not Found',
      message: `Deal with id '${id}' not found`,
    });
  }

  const changes: Record<string, { from: unknown; to: unknown }> = {};

  if (updates.name !== undefined && updates.name !== deal.name) {
    changes.name = { from: deal.name, to: updates.name };
    deal.name = updates.name;
  }
  if (updates.stage !== undefined && updates.stage !== deal.stage) {
    changes.stage = { from: deal.stage, to: updates.stage };
    deal.stage = updates.stage;
  }
  if (updates.amount !== undefined && updates.amount !== deal.amount) {
    changes.amount = { from: deal.amount, to: updates.amount };
    deal.amount = updates.amount;
  }
  if (updates.owner !== undefined && updates.owner !== deal.owner) {
    changes.owner = { from: deal.owner, to: updates.owner };
    deal.owner = updates.owner;
  }

  deal.updated_at = new Date().toISOString();

  request.log.info({
    deal_id: id,
    changes,
  }, 'Deal updated');

  return {
    success: true,
    deal,
    changes,
  };
});

// Reset deals to seed state (useful for demos)
fastify.post('/reset', async () => {
  deals.clear();
  seedDeals();
  return {
    success: true,
    message: 'Deals reset to seed state',
    deals_count: deals.size,
  };
});

// ============================================================================
// Start Server
// ============================================================================

async function start() {
  // Seed initial data
  seedDeals();

  try {
    await fastify.listen({ port: PORT, host: HOST });
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                     FAKE CRM SERVICE                       ║
╠════════════════════════════════════════════════════════════╣
║  URL:     http://${HOST}:${PORT}                              ║
║  API Key: ${API_KEY}                            ║
╠════════════════════════════════════════════════════════════╣
║  Endpoints:                                                ║
║    GET  /health        - Health check (no auth)            ║
║    GET  /deals         - List all deals                    ║
║    GET  /deals/:id     - Get single deal                   ║
║    POST /deals/:id     - Update deal                       ║
║    PATCH /deals/:id    - Update deal (alias)               ║
║    POST /reset         - Reset to seed data                ║
╚════════════════════════════════════════════════════════════╝
`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
