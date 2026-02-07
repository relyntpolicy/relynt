import type {
  RelyntClientConfig,
  RequestActionParams,
  ActionResult,
  PollApprovalParams,
  ApprovalResult,
  ApprovalStatus,
} from "./types.js";
import {
  RelyntError,
  AuthenticationError,
  RequestError,
  ApprovalTimeoutError,
  NetworkError,
} from "./errors.js";

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_POLL_INTERVAL_MS = 3_000;
const DEFAULT_POLL_TIMEOUT_MS = 300_000; // 5 minutes

/**
 * Relynt gateway client for AI agents.
 *
 * @example
 * ```ts
 * const client = new RelyntClient({
 *   baseUrl: "http://localhost:3001",
 *   agentSecret: process.env.RELYNT_AGENT_SECRET!,
 * });
 *
 * const result = await client.requestAction({
 *   action: "update_deal",
 *   resource: "crm:deal:123",
 *   payload: { amount: 52000, previous_amount: 50000 },
 * });
 * ```
 */
export class RelyntClient {
  private readonly baseUrl: string;
  private readonly agentSecret: string;
  private readonly timeoutMs: number;

  constructor(config: RelyntClientConfig) {
    if (!config.baseUrl) {
      throw new RelyntError("baseUrl is required");
    }
    if (!config.agentSecret) {
      throw new RelyntError("agentSecret is required");
    }

    // Strip trailing slash from base URL
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.agentSecret = config.agentSecret;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  /**
   * Request authorization for an agent action through the Relynt gateway.
   *
   * The gateway evaluates the request against the organization's policy
   * and returns a decision: allow, deny, or pending_approval.
   *
   * @returns The policy decision and receipt information
   * @throws {AuthenticationError} If credentials are invalid
   * @throws {RequestError} If the request is malformed
   * @throws {NetworkError} If the gateway is unreachable
   */
  async requestAction(params: RequestActionParams): Promise<ActionResult> {
    const body = {
      instance_id: params.instanceId ?? "sdk-default",
      action: params.action,
      resource: params.resource,
      payload: params.payload,
      ...(params.idempotencyKey && {
        idempotency_key: params.idempotencyKey,
      }),
    };

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.agentSecret}`,
    };

    if (params.idempotencyKey) {
      headers["Idempotency-Key"] = params.idempotencyKey;
    }

    const response = await this.fetch("/v1/agent-tool-call", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    const data = await this.parseResponse(response);

    return {
      decision: data.decision as ActionResult["decision"],
      receiptId: data.receipt_id as string,
      approvalId: data.approval_id as string | undefined,
      toolResponse: data.tool_response as Record<string, unknown> | undefined,
      reason: data.reason as string | undefined,
      riskLevel: data.risk_level as ActionResult["riskLevel"],
      policyVersion: data.policy_version as string | undefined,
    };
  }

  /**
   * Poll an approval until it resolves (approved/denied/expired) or times out.
   *
   * Use this after receiving a `pending_approval` decision to wait for
   * a human to approve or deny the action (e.g. via Slack).
   *
   * @returns The final approval result
   * @throws {ApprovalTimeoutError} If the approval does not resolve in time
   * @throws {NetworkError} If the gateway is unreachable
   */
  async pollApproval(params: PollApprovalParams): Promise<ApprovalResult> {
    const intervalMs = params.intervalMs ?? DEFAULT_POLL_INTERVAL_MS;
    const timeoutMs = params.timeoutMs ?? DEFAULT_POLL_TIMEOUT_MS;
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
      try {
        const response = await this.fetch(
          `/v1/approvals/${params.approvalId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${this.agentSecret}`,
            },
          }
        );

        if (response.ok) {
          const data = (await response.json()) as Record<string, unknown>;
          const status = data.status as ApprovalStatus;

          if (status !== "pending") {
            return {
              status,
              decidedBy: data.decided_by as string | undefined,
              decidedAt: data.decided_at as string | undefined,
            };
          }
        }
      } catch {
        // Endpoint may be temporarily unavailable; continue polling
      }

      await sleep(intervalMs);
    }

    throw new ApprovalTimeoutError(params.approvalId, timeoutMs);
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private async fetch(
    path: string,
    init: RequestInit
  ): Promise<Response> {
    const url = `${this.baseUrl}${path}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await globalThis.fetch(url, {
        ...init,
        signal: controller.signal,
      });
      return response;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new NetworkError(
          `Request to ${path} timed out after ${this.timeoutMs}ms`,
          { cause: err }
        );
      }
      throw new NetworkError(
        `Failed to connect to ${this.baseUrl}: ${err instanceof Error ? err.message : String(err)}`,
        { cause: err }
      );
    } finally {
      clearTimeout(timer);
    }
  }

  private async parseResponse(response: Response): Promise<Record<string, unknown>> {
    let data: Record<string, unknown>;

    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      throw new RelyntError(
        `Unexpected response from gateway: ${response.status} ${response.statusText}`,
        { statusCode: response.status }
      );
    }

    if (response.ok) {
      return data;
    }

    // Extract error info from response body
    const errorBody = data.error as Record<string, unknown> | string | undefined;
    const errorMessage =
      typeof errorBody === "string"
        ? errorBody
        : typeof errorBody === "object" && errorBody !== null
          ? (errorBody.message as string) ?? response.statusText
          : response.statusText;
    const errorCode =
      typeof errorBody === "object" && errorBody !== null
        ? (errorBody.code as string)
        : undefined;

    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError(errorMessage, {
        statusCode: response.status,
        code: errorCode,
      });
    }

    throw new RequestError(errorMessage, {
      statusCode: response.status,
      code: errorCode,
    });
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
