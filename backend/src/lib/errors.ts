/**
 * Standard API error class with consistent structure
 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }

  toJSON() {
    const base = {
      error: {
        code: this.code,
        message: this.message,
      } as { code: string; message: string; details?: unknown },
    };
    if (this.details !== undefined) {
      base.error.details = this.details;
    }
    return base;
  }
}

/**
 * Common error factories
 */
export const Errors = {
  badRequest: (message: string, details?: unknown) =>
    new ApiError(400, 'BAD_REQUEST', message, details),

  unauthorized: (message = 'Authentication required') =>
    new ApiError(401, 'UNAUTHORIZED', message),

  forbidden: (message = 'Access denied') =>
    new ApiError(403, 'FORBIDDEN', message),

  notFound: (resource: string) =>
    new ApiError(404, 'NOT_FOUND', `${resource} not found`),

  conflict: (message: string) =>
    new ApiError(409, 'CONFLICT', message),

  validationError: (details: unknown) =>
    new ApiError(422, 'VALIDATION_ERROR', 'Validation failed', details),

  internal: (message = 'Internal server error') =>
    new ApiError(500, 'INTERNAL_ERROR', message),

  serviceUnavailable: (message = 'Service temporarily unavailable') =>
    new ApiError(503, 'SERVICE_UNAVAILABLE', message),
};

/**
 * Standard JSON error response format
 */
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    requestId?: string;
    details?: unknown;
  };
}
