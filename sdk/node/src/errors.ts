/**
 * Base error class for Relynt SDK errors.
 */
export class RelyntError extends Error {
  /** HTTP status code from the gateway, if applicable */
  public readonly statusCode?: number;
  /** Machine-readable error code from the gateway */
  public readonly code?: string;

  constructor(
    message: string,
    options?: { statusCode?: number; code?: string; cause?: unknown }
  ) {
    super(message, { cause: options?.cause });
    this.name = "RelyntError";
    this.statusCode = options?.statusCode;
    this.code = options?.code;
  }
}

/**
 * Thrown when the agent credentials are invalid or missing.
 */
export class AuthenticationError extends RelyntError {
  constructor(message: string, options?: { statusCode?: number; code?: string }) {
    super(message, options);
    this.name = "AuthenticationError";
  }
}

/**
 * Thrown when the request is rejected (4xx) for reasons other than auth.
 */
export class RequestError extends RelyntError {
  constructor(message: string, options?: { statusCode?: number; code?: string }) {
    super(message, options);
    this.name = "RequestError";
  }
}

/**
 * Thrown when polling for an approval exceeds the timeout.
 */
export class ApprovalTimeoutError extends RelyntError {
  /** The approval ID that timed out */
  public readonly approvalId: string;

  constructor(approvalId: string, timeoutMs: number) {
    super(
      `Approval ${approvalId} did not resolve within ${timeoutMs}ms`
    );
    this.name = "ApprovalTimeoutError";
    this.approvalId = approvalId;
  }
}

/**
 * Thrown when a network or connection error occurs.
 */
export class NetworkError extends RelyntError {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "NetworkError";
  }
}
