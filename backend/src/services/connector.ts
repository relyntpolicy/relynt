import crypto from 'node:crypto';
import type { ToolConfig } from '../types/index.js';

// Hardcoded tool config for v0 - will be loaded from tools.yaml later
const toolConfigs: Record<string, ToolConfig> = {
  update_deal: {
    name: 'update_deal',
    endpoint: 'https://api.example.com/deals/{deal_id}',
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
  },
};

export interface ConnectorResult {
  success: boolean;
  response?: Record<string, unknown>;
  response_hash?: string;
  error?: string;
}

export async function executeConnector(
  action: string,
  resource: string,
  payload: Record<string, unknown>
): Promise<ConnectorResult> {
  const config = toolConfigs[action];
  if (!config) {
    return { success: false, error: `No connector configured for action: ${action}` };
  }

  // Extract resource ID from resource string (e.g., "crm:deal:123" -> "123")
  const resourceId = resource.split(':').pop();
  const endpoint = config.endpoint.replace('{deal_id}', resourceId ?? '');

  try {
    const response = await fetch(endpoint, {
      method: config.method,
      headers: config.headers,
      body: JSON.stringify(payload),
    });

    const responseData = await response.json() as Record<string, unknown>;
    const responseHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(responseData))
      .digest('hex');

    if (!response.ok) {
      return {
        success: false,
        response: responseData,
        response_hash: responseHash,
        error: `Connector returned ${response.status}`,
      };
    }

    return {
      success: true,
      response: responseData,
      response_hash: responseHash,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, error: message };
  }
}
