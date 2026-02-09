# Agent Integration Guide

Connect your enterprise agent to Relynt in under 30 minutes. No SDK required — just HTTP.

## How it works

Your agent calls Relynt's gateway before performing any write action.
Relynt evaluates your policy, optionally routes to Slack for human approval,
executes the connector, and records a signed receipt.

```
Agent → Relynt Gateway → Policy → Approval? → Connector → Receipt
```

Your agent gets back a decision: `allow`, `deny`, or `pending_approval`.

---

## Step 1: Register an agent

1. Log in to the Relynt dashboard.
2. Go to **Agents → Register Agent**.
3. Provide a **name** (required) and optional **description**.
4. This creates an `agent_id` that identifies your agent in receipts, policies, and approvals.

## Step 2: Rotate a credential

1. Open the agent's **Integration** tab.
2. Click **Rotate Credential**.
3. Copy the plaintext secret — it is shown exactly once.
4. Store it in your secrets manager (k8s secret, Vault, AWS Secrets Manager, Lambda env, etc.).

> **Warning:** The secret cannot be retrieved after you close the modal. If you lose it, rotate again — the previous credential is automatically revoked.

## Step 3: Set environment variables

Add these to your agent's runtime. Never commit secrets to version control.

```bash
export RELYNT_API_BASE_URL="https://your-relynt-instance"
export RELYNT_AGENT_ID="<from agent detail page>"
export RELYNT_AGENT_SECRET="<from rotation modal>"
```

## Step 4: Call the gateway

Before your agent performs a write, send a `POST /v1/agent-tool-call` request.

### Headers

| Header             | Value                                      | Required    |
|--------------------|--------------------------------------------|-------------|
| `Authorization`    | `Bearer <agent_id>:<agent_secret>`         | Yes         |
| `Content-Type`     | `application/json`                         | Yes         |
| `Idempotency-Key`  | `<uuid>` (unique per request)              | Recommended |

### Body

```json
{
  "instance_id": "run-123",
  "action": "update_deal",
  "resource": "crm:deal:123",
  "payload": {
    "amount": 52000,
    "previous_amount": 50000
  }
}
```

| Field          | Type   | Required | Description                                       |
|----------------|--------|----------|---------------------------------------------------|
| `instance_id`  | string | Yes      | Unique identifier per agent execution or run.      |
| `action`       | string | Yes      | The operation to perform (e.g. `update_deal`).     |
| `resource`     | string | Yes      | Target identifier (e.g. `crm:deal:123`).           |
| `payload`      | object | No       | Arbitrary data for the action.                     |

### Example: Node.js / TypeScript (fetch)

```typescript
import { randomUUID } from "crypto";

const res = await fetch(`${process.env.RELYNT_API_BASE_URL}/v1/agent-tool-call`, {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${AGENT_ID}:${SECRET}`,
    "Content-Type": "application/json",
    "Idempotency-Key": randomUUID(),
  },
  body: JSON.stringify({
    instance_id: `run-${Date.now()}`,
    action: "update_deal",
    resource: "crm:deal:123",
    payload: { amount: 52000, previous_amount: 50000 },
  }),
});

const data = await res.json();
```

### Example: Python (requests)

```python
import os, uuid, time, requests

res = requests.post(
    f"{os.environ['RELYNT_API_BASE_URL']}/v1/agent-tool-call",
    headers={
        "Authorization": f"Bearer {AGENT_ID}:{SECRET}",
        "Content-Type": "application/json",
        "Idempotency-Key": str(uuid.uuid4()),
    },
    json={
        "instance_id": f"run-{int(time.time())}",
        "action": "update_deal",
        "resource": "crm:deal:123",
        "payload": {"amount": 52000, "previous_amount": 50000},
    },
)
data = res.json()
```

### Example: cURL

```bash
curl -X POST "${RELYNT_API_BASE_URL}/v1/agent-tool-call" \
  -H "Authorization: Bearer ${RELYNT_AGENT_ID}:${RELYNT_AGENT_SECRET}" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{
    "instance_id": "my-instance-1",
    "action": "update_deal",
    "resource": "crm:deal:123",
    "payload": { "amount": 52000, "previous_amount": 50000 }
  }'
```

## Step 5: Handle the decision

The response includes a `decision` field:

| Decision            | Meaning                                                                 |
|---------------------|-------------------------------------------------------------------------|
| `allow`             | Proceed. The connector may have already executed the action.            |
| `deny`              | Do not proceed. The `reason` field explains why.                        |
| `pending_approval`  | A human approval has been requested via Slack. The response includes an `approval_id`. Your agent can wait, poll, or proceed with a fallback. |

Every response also includes:

- `receipt_id` — unique audit record for the request
- `policy_version` — which policy version was evaluated
- `risk_level` — `low`, `medium`, or `high`
- `reason` — human-readable explanation (when applicable)

## Step 6: View receipts

Every gateway call — allowed, denied, or pending — produces a signed, append-only receipt.

- **Dashboard:** Go to **Receipts** in the sidebar. Filter by agent, decision, risk level, and time range.
- **API:** `GET /v1/receipts` (with auth) returns receipts for the organization.
- **Verification:** `GET /v1/receipts/:id/verify` checks the HMAC signature for tamper detection.

---

## Idempotency

Send an `Idempotency-Key` header (UUID recommended) to enable safe retries:

- **Same key + same payload** → returns the cached response without re-executing.
- **Same key + different payload** → returns `409 Conflict` with `IDEMPOTENCY_CONFLICT` error.
- Keys are scoped to (organization, agent).

---

## Security notes

- Agent secrets are hashed with bcrypt and stored only as hashes. The plaintext is shown once during rotation.
- Never log or expose `Authorization` headers in your agent's logs.
- All receipts are append-only (database triggers prevent modification).
- Receipts are HMAC-signed for tamper detection.

---

## Troubleshooting

| Symptom                       | Check                                                      |
|-------------------------------|-------------------------------------------------------------|
| `401 Unauthorized`            | Verify `Authorization: Bearer <agent_id>:<secret>` format. |
| `403 Forbidden`               | Agent may be inactive or credential revoked.                |
| `400 Invalid Request`         | Check `instance_id`, `action`, and `resource` are present.  |
| `409 Idempotency Conflict`    | You reused an `Idempotency-Key` with different payload.     |
| `pending_approval` but no Slack message | Check Slack channel configuration in dashboard settings. |
