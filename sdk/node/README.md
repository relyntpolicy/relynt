# @relynt/sdk

Node.js / TypeScript SDK for the [Relynt](https://relynt.dev) authorization gateway.

Relynt sits between your AI agents and the tools they call, enforcing policies,
routing approvals, and creating signed receipts for every action.

## Install

```bash
npm install @relynt/sdk
# or
pnpm add @relynt/sdk
```

## Quick start

```typescript
import { RelyntClient } from "@relynt/sdk";

const client = new RelyntClient({
  baseUrl: process.env.RELYNT_API_BASE_URL!,
  agentSecret: process.env.RELYNT_AGENT_SECRET!,
});

const result = await client.requestAction({
  action: "update_deal",
  resource: "crm:deal:123",
  payload: {
    amount: 52000,
    previous_amount: 50000,
  },
});

console.log(result.decision);  // "allow" | "deny" | "pending_approval"
console.log(result.receiptId); // UUID of the signed receipt
```

## Handling approvals

When the policy requires human approval, the decision will be
`"pending_approval"` and an `approvalId` is returned. Use `pollApproval`
to wait for the decision:

```typescript
if (result.decision === "pending_approval") {
  const approval = await client.pollApproval({
    approvalId: result.approvalId!,
    timeoutMs: 300_000, // 5 minutes
  });

  console.log(approval.status);    // "approved" | "denied" | "expired"
  console.log(approval.decidedBy); // e.g. "slack:U12345"
}
```

## Idempotency

Pass an `idempotencyKey` to prevent duplicate processing when retrying:

```typescript
const result = await client.requestAction({
  action: "update_deal",
  resource: "crm:deal:123",
  payload: { amount: 52000 },
  idempotencyKey: "my-unique-key-abc123",
});
```

## Error handling

The SDK throws typed errors that you can catch and handle:

```typescript
import {
  RelyntClient,
  AuthenticationError,
  RequestError,
  ApprovalTimeoutError,
  NetworkError,
} from "@relynt/sdk";

try {
  const result = await client.requestAction({ ... });
} catch (err) {
  if (err instanceof AuthenticationError) {
    // Invalid or expired agent secret (401/403)
  } else if (err instanceof RequestError) {
    // Bad request (4xx)
  } else if (err instanceof NetworkError) {
    // Gateway unreachable or request timed out
  }
}
```

## API reference

### `new RelyntClient(config)`

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `baseUrl` | `string` | Yes | Relynt gateway URL |
| `agentSecret` | `string` | Yes | Agent credential from rotation |
| `timeoutMs` | `number` | No | Request timeout (default: 30000) |

### `client.requestAction(params)`

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `action` | `string` | Yes | Operation name (e.g. `"update_deal"`) |
| `resource` | `string` | Yes | Resource identifier (e.g. `"crm:deal:123"`) |
| `payload` | `object` | Yes | Action payload |
| `idempotencyKey` | `string` | No | Deduplication key |
| `instanceId` | `string` | No | Agent instance identifier |

Returns `ActionResult`:

```typescript
{
  decision: "allow" | "deny" | "pending_approval";
  receiptId: string;
  approvalId?: string;
  toolResponse?: Record<string, unknown>;
  reason?: string;
  riskLevel?: "low" | "medium" | "high";
  policyVersion?: string;
}
```

### `client.pollApproval(params)`

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `approvalId` | `string` | Yes | Approval ID from `requestAction` |
| `intervalMs` | `number` | No | Poll interval (default: 3000) |
| `timeoutMs` | `number` | No | Max wait time (default: 300000) |

Returns `ApprovalResult`:

```typescript
{
  status: "approved" | "denied" | "expired";
  decidedBy?: string;
  decidedAt?: string;
}
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `RELYNT_API_BASE_URL` | Gateway URL |
| `RELYNT_AGENT_SECRET` | Agent credential (from dashboard rotation) |
| `RELYNT_AGENT_ID` | Agent UUID (informational) |
| `RELYNT_ORG_ID` | Organization UUID (informational) |

## License

MIT
