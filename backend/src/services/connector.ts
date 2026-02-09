import { supabaseAdmin } from '../lib/supabase.js';
import { config } from '../config.js';
import { hashPayload } from './receipt.js';

// Demo connector ID (must match demo-bootstrap DEMO_IDS.CONNECTOR_ID) for dev fallback key
const DEMO_CONNECTOR_ID = 'de000000-0000-4000-a000-000000000006';
const DEMO_CONNECTOR_API_KEY = 'demo-api-key-12345';

// ============================================================================
// Types
// ============================================================================

export interface ConnectorActionConfig {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  headers?: Record<string, string>;
  body_template?: Record<string, unknown>;
}

export interface ConnectorConfig {
  actions: Record<string, ConnectorActionConfig>;
  auth?: {
    type: 'bearer' | 'basic' | 'api_key' | 'none';
    secret_key?: string; // References connector_secrets.key_name
    header_name?: string; // For api_key type, e.g., "X-API-Key"
  };
  default_headers?: Record<string, string>;
  timeout_ms?: number;
}

export interface ConnectorData {
  id: string;
  organizationId: string;
  name: string;
  type: string;
  baseUrl: string;
  config: ConnectorConfig;
  isActive: boolean;
}

export interface ExecutionRequest {
  organizationId: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  idempotencyKey?: string;
}

export interface ExecutionResult {
  success: boolean;
  connectorId: string;
  connectorName: string;
  statusCode?: number;
  responseBody?: unknown;
  responseHash?: string;
  error?: string;
  durationMs: number;
}

// Legacy interface for backwards compatibility
export interface ConnectorResult {
  success: boolean;
  response?: Record<string, unknown>;
  response_hash?: string;
  error?: string;
}

// ============================================================================
// Safe Defaults
// ============================================================================

const DEFAULT_TIMEOUT_MS = 30000; // 30 seconds
const MAX_TIMEOUT_MS = 60000; // 60 seconds
const MAX_RESPONSE_SIZE = 1024 * 1024; // 1MB

// Headers that should never be logged or stored in receipts
const SENSITIVE_HEADERS = ['authorization', 'x-api-key', 'api-key', 'x-auth-token'];

// ============================================================================
// Connector Resolution
// ============================================================================

/**
 * Find connector for a given action within an organization
 *
 * For v0, we search connectors where config.actions contains the action name.
 */
export async function resolveConnector(
  organizationId: string,
  action: string
): Promise<ConnectorData | null> {
  const { data, error } = await supabaseAdmin
    .from('connectors')
    .select('*')
    .eq('organization_id', organizationId)
    .eq('is_active', true);

  if (error || !data || data.length === 0) {
    return null;
  }

  // Find connector that handles this action
  for (const connector of data) {
    const connectorConfig = connector.config as ConnectorConfig | null;
    if (connectorConfig?.actions?.[action]) {
      return {
        id: connector.id,
        organizationId: connector.organization_id,
        name: connector.name,
        type: connector.type,
        baseUrl: connector.base_url,
        config: connectorConfig,
        isActive: connector.is_active,
      };
    }
  }

  return null;
}

// ============================================================================
// Secret Retrieval
// ============================================================================

/**
 * Retrieve decrypted secret for a connector
 *
 * For v0, we try the RPC first, then fall back to a simple query
 * for development environments where encryption isn't set up.
 */
export async function getConnectorSecret(
  connectorId: string,
  keyName: string
): Promise<string | null> {
  // Dev fallback: demo connector always uses known key so fake CRM accepts requests (avoids DB encoding issues)
  if (
    config.NODE_ENV !== 'production' &&
    connectorId === DEMO_CONNECTOR_ID &&
    keyName === 'api_key'
  ) {
    return DEMO_CONNECTOR_API_KEY;
  }

  // Try the decrypt RPC first (production path)
  try {
    const { data, error } = await supabaseAdmin.rpc('decrypt_connector_secret', {
      p_connector_id: connectorId,
      p_key_name: keyName,
      p_encryption_key: config.RECEIPT_SIGNING_SECRET,
    });

    if (!error && data) {
      return data as string;
    }
  } catch {
    // RPC doesn't exist, fall through to fallback
  }

  // Fallback: check if secret is stored as plain text (dev only)
  // In production, this should never return data
  console.warn('[Connector] Using fallback secret retrieval - NOT SECURE FOR PRODUCTION');

  const { data: secretRow, error: secretError } = await supabaseAdmin
    .from('connector_secrets')
    .select('encrypted_value')
    .eq('connector_id', connectorId)
    .eq('key_name', keyName)
    .single();

  if (secretError || !secretRow) {
    return null;
  }

  // Decode encrypted_value (BYTEA). Postgres/Supabase may return hex, base64, Buffer, or { data: number[] }
  const value = secretRow.encrypted_value;

  function decodeToUtf8(buf: Buffer): string | null {
    try {
      const s = buf.toString('utf-8');
      return s;
    } catch {
      return null;
    }
  }

  // Handle JSON-serialized Buffer objects ({"type":"Buffer","data":[...]})
  // This happens when Node.js Buffer is passed to Supabase client for BYTEA columns
  function unwrapSerializedBuffer(s: string): string | null {
    if (s.startsWith('{"type":"Buffer","data":[')) {
      try {
        const parsed = JSON.parse(s);
        if (parsed?.type === 'Buffer' && Array.isArray(parsed.data)) {
          return Buffer.from(parsed.data).toString('utf-8');
        }
      } catch {
        // Not valid JSON, ignore
      }
    }
    return null;
  }

  if (typeof value === 'string') {
    const hex = value.replace(/^\\x/i, '');
    if (/^[0-9a-f]+$/i.test(hex) && hex.length % 2 === 0) {
      const decoded = decodeToUtf8(Buffer.from(hex, 'hex'));
      if (decoded != null) {
        const unwrapped = unwrapSerializedBuffer(decoded);
        if (unwrapped != null) return unwrapped;
        return decoded;
      }
    }
    try {
      const decoded = decodeToUtf8(Buffer.from(value, 'base64'));
      if (decoded != null && decoded.length > 0) return decoded;
    } catch {
      // not base64, use as plain string (e.g. dev plaintext)
    }
    return value;
  }

  if (Buffer.isBuffer(value)) {
    return value.toString('utf-8');
  }

  if (value && typeof value === 'object') {
    if ('data' in value && Array.isArray((value as { data: number[] }).data)) {
      return Buffer.from((value as { data: number[] }).data).toString('utf-8');
    }
    if (value instanceof Uint8Array || (typeof (value as Uint8Array).byteLength === 'number' && (value as Uint8Array).buffer)) {
      return Buffer.from(value as Uint8Array).toString('utf-8');
    }
  }

  return null;
}

// ============================================================================
// URL Building
// ============================================================================

/**
 * Build the full URL for an action, replacing path parameters
 */
function buildUrl(
  baseUrl: string,
  path: string,
  resource: string,
  payload: Record<string, unknown>
): string {
  let url = `${baseUrl.replace(/\/$/, '')}${path}`;

  // Replace {resource_id} with the resource identifier
  // Resource format: "type:subtype:id" -> extract the id part
  const resourceParts = resource.split(':');
  const resourceId = resourceParts[resourceParts.length - 1];
  url = url.replace('{resource_id}', encodeURIComponent(resourceId));

  // Replace other path parameters from payload
  const pathParams = url.match(/\{(\w+)\}/g) || [];
  for (const param of pathParams) {
    const key = param.slice(1, -1); // Remove { and }
    if (key in payload) {
      url = url.replace(param, encodeURIComponent(String(payload[key])));
    }
  }

  return url;
}

/**
 * Build request body from template and payload
 */
function buildRequestBody(
  template: Record<string, unknown> | undefined,
  payload: Record<string, unknown>
): Record<string, unknown> | undefined {
  if (!template) {
    // No template, use payload directly
    return payload;
  }

  // Deep clone template and merge with payload values
  const body = JSON.parse(JSON.stringify(template)) as Record<string, unknown>;

  function replaceValues(obj: Record<string, unknown>): void {
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string' && value.startsWith('{{') && value.endsWith('}}')) {
        // Template variable: {{fieldName}}
        const fieldName = value.slice(2, -2).trim();
        if (fieldName in payload) {
          obj[key] = payload[fieldName];
        }
      } else if (typeof value === 'object' && value !== null) {
        replaceValues(value as Record<string, unknown>);
      }
    }
  }

  replaceValues(body);
  return body;
}

// ============================================================================
// Safe Logging
// ============================================================================

/**
 * Redact sensitive information from headers for logging
 */
function redactHeaders(headers: Record<string, string>): Record<string, string> {
  const redacted: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (SENSITIVE_HEADERS.includes(key.toLowerCase())) {
      redacted[key] = '[REDACTED]';
    } else {
      redacted[key] = value;
    }
  }
  return redacted;
}

// ============================================================================
// Connector Execution
// ============================================================================

/**
 * Execute a connector call
 *
 * This function:
 * 1. Resolves the connector for the action
 * 2. Retrieves the authentication secret
 * 3. Builds the request URL and body
 * 4. Executes the HTTP request with safe defaults
 * 5. Returns the result (without leaking secrets)
 */
export async function executeConnector(
  request: ExecutionRequest
): Promise<ExecutionResult> {
  const startTime = Date.now();

  // Step 1: Resolve connector
  const connector = await resolveConnector(request.organizationId, request.action);

  if (!connector) {
    return {
      success: false,
      connectorId: '',
      connectorName: 'unknown',
      error: `No connector found for action: ${request.action}`,
      durationMs: Date.now() - startTime,
    };
  }

  const actionConfig = connector.config.actions[request.action];
  if (!actionConfig) {
    return {
      success: false,
      connectorId: connector.id,
      connectorName: connector.name,
      error: `Action not configured: ${request.action}`,
      durationMs: Date.now() - startTime,
    };
  }

  // Step 2: Build headers
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'User-Agent': 'Relynt-Gateway/1.0',
    ...connector.config.default_headers,
    ...actionConfig.headers,
  };

  // Add idempotency key if present
  if (request.idempotencyKey) {
    headers['Idempotency-Key'] = request.idempotencyKey;
  }

  // Step 3: Add authentication
  if (connector.config.auth && connector.config.auth.type !== 'none') {
    const authConfig = connector.config.auth;

    if (authConfig.secret_key) {
      const secret = await getConnectorSecret(connector.id, authConfig.secret_key);

      if (!secret) {
        return {
          success: false,
          connectorId: connector.id,
          connectorName: connector.name,
          error: `Authentication secret not found: ${authConfig.secret_key}`,
          durationMs: Date.now() - startTime,
        };
      }

      switch (authConfig.type) {
        case 'bearer':
          headers['Authorization'] = `Bearer ${secret}`;
          break;
        case 'basic':
          headers['Authorization'] = `Basic ${Buffer.from(secret).toString('base64')}`;
          break;
        case 'api_key':
          headers[authConfig.header_name || 'X-API-Key'] = secret;
          break;
      }
    }
  }

  // Step 4: Build URL
  const url = buildUrl(
    connector.baseUrl,
    actionConfig.path,
    request.resource,
    request.payload
  );

  // Step 5: Build request body
  const body = ['POST', 'PUT', 'PATCH'].includes(actionConfig.method)
    ? buildRequestBody(actionConfig.body_template, request.payload)
    : undefined;

  // Step 6: Execute request with timeout
  const timeout = Math.min(
    connector.config.timeout_ms || DEFAULT_TIMEOUT_MS,
    MAX_TIMEOUT_MS
  );

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    console.log('[Connector] Executing request:', {
      connectorId: connector.id,
      connectorName: connector.name,
      url,
      method: actionConfig.method,
      headers: redactHeaders(headers),
      hasBody: !!body,
    });

    const response = await fetch(url, {
      method: actionConfig.method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Step 7: Read and limit response
    const responseText = await response.text();
    const truncatedResponse = responseText.slice(0, MAX_RESPONSE_SIZE);

    let responseBody: unknown;
    try {
      responseBody = JSON.parse(truncatedResponse);
    } catch {
      responseBody = truncatedResponse;
    }

    // Step 8: Hash response for receipt
    const responseHash = hashPayload({ body: responseBody, status: response.status });

    const success = response.ok;

    console.log('[Connector] Request completed:', {
      connectorId: connector.id,
      success,
      statusCode: response.status,
      durationMs: Date.now() - startTime,
    });

    return {
      success,
      connectorId: connector.id,
      connectorName: connector.name,
      statusCode: response.status,
      responseBody,
      responseHash,
      error: success ? undefined : `HTTP ${response.status}: ${response.statusText}`,
      durationMs: Date.now() - startTime,
    };
  } catch (err) {
    clearTimeout(timeoutId);

    const error = err instanceof Error ? err.message : 'Unknown error';
    const isTimeout = error.includes('aborted') || error.includes('timeout');

    console.error('[Connector] Request failed:', {
      connectorId: connector.id,
      error,
      isTimeout,
      durationMs: Date.now() - startTime,
    });

    return {
      success: false,
      connectorId: connector.id,
      connectorName: connector.name,
      error: isTimeout ? 'Request timed out' : error,
      durationMs: Date.now() - startTime,
    };
  }
}

/**
 * Check if a connector exists for an action (without executing)
 */
export async function hasConnector(
  organizationId: string,
  action: string
): Promise<boolean> {
  const connector = await resolveConnector(organizationId, action);
  return connector !== null;
}

/**
 * Execute connector and return simplified result
 * (Convenience wrapper maintaining backwards compatibility)
 */
export async function executeConnectorSimple(
  organizationId: string,
  action: string,
  resource: string,
  payload: Record<string, unknown>,
  idempotencyKey?: string
): Promise<ConnectorResult> {
  const result = await executeConnector({
    organizationId,
    action,
    resource,
    payload,
    idempotencyKey,
  });

  return {
    success: result.success,
    response: result.responseBody as Record<string, unknown> | undefined,
    response_hash: result.responseHash,
    error: result.error,
  };
}
