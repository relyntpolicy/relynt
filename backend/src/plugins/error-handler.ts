import { FastifyPluginAsync, FastifyError } from 'fastify';
import fp from 'fastify-plugin';
import { ApiError, ErrorResponse } from '../lib/errors.js';
import { ZodError } from 'zod';

/**
 * Global error handler plugin
 * Converts all errors to consistent JSON format
 */
const errorHandlerPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.setErrorHandler((error: FastifyError | ApiError | ZodError | Error, request, reply) => {
    const requestId = request.requestId;

    // Log the error
    request.log.error({
      err: error,
      requestId,
      path: request.url,
      method: request.method,
    });

    // Handle ApiError (our custom errors)
    if (error instanceof ApiError) {
      const response: ErrorResponse = {
        error: {
          code: error.code,
          message: error.message,
          requestId,
        },
      };
      if (error.details !== undefined) {
        response.error.details = error.details;
      }
      return reply.status(error.statusCode).send(response);
    }

    // Handle Zod validation errors
    if (error instanceof ZodError) {
      const response: ErrorResponse = {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          requestId,
          details: error.errors.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        },
      };
      return reply.status(422).send(response);
    }

    // Handle Fastify validation errors
    if ('validation' in error && error.validation) {
      const response: ErrorResponse = {
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
          requestId,
          details: error.validation,
        },
      };
      return reply.status(400).send(response);
    }

    // Handle Fastify errors with statusCode
    if ('statusCode' in error && typeof error.statusCode === 'number') {
      const response: ErrorResponse = {
        error: {
          code: error.code || 'ERROR',
          message: error.message,
          requestId,
        },
      };
      return reply.status(error.statusCode).send(response);
    }

    // Generic server error
    const response: ErrorResponse = {
      error: {
        code: 'INTERNAL_ERROR',
        message: process.env.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : error.message,
        requestId,
      },
    };
    return reply.status(500).send(response);
  });

  // Handle 404s
  fastify.setNotFoundHandler((request, reply) => {
    const response: ErrorResponse = {
      error: {
        code: 'NOT_FOUND',
        message: `Route ${request.method} ${request.url} not found`,
        requestId: request.requestId,
      },
    };
    reply.status(404).send(response);
  });
};

export default fp(errorHandlerPlugin, {
  name: 'error-handler',
  dependencies: ['request-id'],
});
