import type { FastifyInstance } from 'fastify';
import { getReceipt, verifySignature } from '../../services/receipt.js';

export async function receiptsRoutes(fastify: FastifyInstance) {
  fastify.get<{ Params: { id: string } }>('/v1/receipts/:id', async (request, reply) => {
    const { id } = request.params;

    const receipt = await getReceipt(id);
    if (!receipt) {
      return reply.status(404).send({ error: 'Receipt not found' });
    }

    return reply.status(200).send(receipt);
  });

  fastify.get<{ Params: { id: string } }>('/v1/receipts/:id/verify', async (request, reply) => {
    const { id } = request.params;

    const receipt = await getReceipt(id);
    if (!receipt) {
      return reply.status(404).send({ error: 'Receipt not found' });
    }

    const valid = verifySignature(receipt);
    return reply.status(200).send({ valid });
  });
}
