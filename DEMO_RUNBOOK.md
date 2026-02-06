# Relynt Demo Runbook

This guide walks you through running the full Relynt demo, showcasing the authorization gateway for AI agent write actions.

## Overview

The demo demonstrates three authorization outcomes:
1. **ALLOW** - Small amount changes (≤$5,000) are automatically approved
2. **PENDING_APPROVAL** - Stage changes to "closed-won" or "closed-lost" require human approval via Slack
3. **DENY** - Changing the deal owner field is always blocked

## Prerequisites

- Node.js 20+
- pnpm (for backend)
- npm (for fake-crm)
- A Supabase project with migrations applied
- (Optional) Slack workspace for approval flow

## Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Dashboard     │      │  Relynt Gateway │      │    Fake CRM     │
│   (Next.js)     │─────▶│    (Fastify)    │─────▶│   (Fastify)     │
│   Port 3000     │      │   Port 3001     │      │   Port 4000     │
└─────────────────┘      └────────┬────────┘      └─────────────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │    Supabase     │
                         │   (Database)    │
                         └─────────────────┘
```

## Quick Start

### 1. Start the Fake CRM

```bash
cd backend/tools/fake-crm
npm install
npm run dev
```

You should see:
```
╔════════════════════════════════════════════════════════════╗
║                     FAKE CRM SERVICE                       ║
╠════════════════════════════════════════════════════════════╣
║  URL:     http://0.0.0.0:4000                              ║
║  API Key: demo-api-key-12345                               ║
╚════════════════════════════════════════════════════════════╝
```

### 2. Start the Relynt Gateway

In a new terminal:

```bash
cd backend
pnpm install
pnpm dev
```

You should see:
```
[INFO] Server listening at http://127.0.0.1:3001
```

### 3. Start the Dashboard (Optional)

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Dashboard available at http://localhost:3000

### 4. Bootstrap the Demo Tenant

```bash
curl -X POST http://localhost:3001/internal/demo/bootstrap \
  -H "X-Admin-Key: dev-admin-key-change-me" \
  -H "Content-Type: application/json"
```

Expected response:
```json
{
  "success": true,
  "already_existed": false,
  "created": {
    "organization": true,
    "agent": true,
    "credential": true,
    "policy": true,
    "connector": true
  },
  "ids": {
    "org_id": "de000000-0000-4000-a000-000000000001",
    "agent_id": "de000000-0000-4000-a000-000000000002",
    "policy_id": "de000000-0000-4000-a000-000000000004",
    ...
  },
  "agent_credential": "rlyt_demo_64621d12859f694142ca2e423a638d6a"
}
```

**Save the `agent_credential`** - it's only shown on first creation!

---

## Demo Scenarios

### Demo Credentials

```
Agent ID:    de000000-0000-4000-a000-000000000002
Credential:  rlyt_demo_64621d12859f694142ca2e423a638d6a
```

Authorization header format:
```
Authorization: Bearer <agent_id>:<credential>
```

### Scenario A: ALLOW (Small Amount Change)

Change deal amount by $2,000 (under $5,000 threshold):

```bash
curl -X POST http://localhost:3001/v1/agent-tool-call \
  -H "Authorization: Bearer de000000-0000-4000-a000-000000000002:rlyt_demo_64621d12859f694142ca2e423a638d6a" \
  -H "Content-Type: application/json" \
  -d '{
    "instance_id": "demo-allow-1",
    "action": "update_deal",
    "resource": "crm:deal:1",
    "payload": {
      "amount": 52000,
      "previous_amount": 50000
    }
  }'
```

Expected response:
```json
{
  "decision": "allow",
  "receipt_id": "...",
  "tool_response": {
    "success": true,
    "deal": { "id": "1", "amount": 52000, ... },
    "changes": { "amount": { "from": 50000, "to": 52000 } }
  },
  "policy_version": "v1",
  "risk_level": "low"
}
```

### Scenario B: PENDING_APPROVAL (Stage Change)

Change deal stage to "closed-won":

```bash
curl -X POST http://localhost:3001/v1/agent-tool-call \
  -H "Authorization: Bearer de000000-0000-4000-a000-000000000002:rlyt_demo_64621d12859f694142ca2e423a638d6a" \
  -H "Content-Type: application/json" \
  -d '{
    "instance_id": "demo-pending-1",
    "action": "update_deal",
    "resource": "crm:deal:2",
    "payload": {
      "stage": "closed-won"
    }
  }'
```

Expected response:
```json
{
  "decision": "pending_approval",
  "receipt_id": "...",
  "approval_id": "...",
  "reason": "Stage \"closed-won\" requires approval",
  "policy_version": "v1",
  "risk_level": "high"
}
```

If Slack is configured, an approval message is sent to the channel.

### Scenario C: DENY (Owner Change)

Attempt to change deal owner:

```bash
curl -X POST http://localhost:3001/v1/agent-tool-call \
  -H "Authorization: Bearer de000000-0000-4000-a000-000000000002:rlyt_demo_64621d12859f694142ca2e423a638d6a" \
  -H "Content-Type: application/json" \
  -d '{
    "instance_id": "demo-deny-1",
    "action": "update_deal",
    "resource": "crm:deal:3",
    "payload": {
      "owner": "new-owner@company.com"
    }
  }'
```

Expected response:
```json
{
  "decision": "deny",
  "receipt_id": "...",
  "reason": "Field \"owner\" is not allowed to be modified",
  "policy_version": "v1",
  "risk_level": "high"
}
```

---

## Viewing Receipts

### Via API

Get a receipt:
```bash
curl http://localhost:3001/v1/receipts/<receipt_id>
```

Verify signature:
```bash
curl http://localhost:3001/v1/receipts/<receipt_id>/verify
```

### Via Dashboard

1. Open http://localhost:3000/app/receipts
2. Click on any receipt to see the full timeline and details
3. Click "Verify Signature" to cryptographically verify the receipt

---

## Using the Dashboard Demo Page

1. Navigate to http://localhost:3000/app/demo
2. Click **"Setup Demo"** to bootstrap the demo tenant
3. Run each action:
   - **Small Amount Change** → Shows ALLOW
   - **Stage to Closed-Won** → Shows PENDING_APPROVAL
   - **Change Deal Owner** → Shows DENY
4. View results inline, click receipt links to see details
5. Go to **Receipts** page to see the full audit trail

---

## Resetting Demo Data

### Reset Fake CRM Data

```bash
curl -X POST http://localhost:4000/reset \
  -H "X-API-Key: demo-api-key-12345"
```

### Re-bootstrap Demo Tenant

The bootstrap endpoint is idempotent. Calling it again returns existing IDs:

```bash
curl -X POST http://localhost:3001/internal/demo/bootstrap \
  -H "X-Admin-Key: dev-admin-key-change-me"
```

---

## Slack approval notifications

When a request gets **pending_approval** (e.g. "Stage to Closed-Won"), the gateway can post a message to a Slack channel with Approve/Deny buttons. If you don’t see approval requests in Slack, the backend is running without Slack configured.

**You need all three of these set** (e.g. in repo root `.env` or `backend/.env`):

| Variable | Description |
|----------|-------------|
| `SLACK_BOT_TOKEN` | Bot token starting with `xoxb-` (OAuth & Permissions → Bot User OAuth Token) |
| `SLACK_SIGNING_SECRET` | Signing Secret from Basic Information (used to verify button clicks) |
| `SLACK_CHANNEL_ID` | Channel ID where messages are sent (e.g. `C0123456789`; right‑click channel → View channel details) |

### Slack + ngrok setup checklist

Do these in order. Use **`backend/.env`** for all env vars.

1. **Slack app** – [api.slack.com/apps](https://api.slack.com/apps) → Create New App → From scratch.
2. **Bot token** – OAuth & Permissions → Bot Token Scopes: add `chat:write` and `channels:read`. Install to workspace → copy **Bot User OAuth Token** (`xoxb-...`) → in `backend/.env`: `SLACK_BOT_TOKEN=xoxb-...`.
3. **Signing secret** – Basic Information → App Credentials → Signing Secret → in `backend/.env`: `SLACK_SIGNING_SECRET=...`.
4. **Channel** – In Slack, `/invite @YourApp` in the channel. Right‑click channel → View channel details → copy Channel ID → in `backend/.env`: `SLACK_CHANNEL_ID=C0123456789`.
5. **Start backend** – `cd backend && pnpm dev` (so it’s listening on 3001).
6. **Install ngrok** (if needed): Download from [ngrok.com/download](https://ngrok.com/download) (macOS), unzip, and move `ngrok` into your PATH. Or: `brew install ngrok`. Then **add your authtoken** (free account required): sign up at [dashboard.ngrok.com/signup](https://dashboard.ngrok.com/signup), copy your authtoken from [get-started/your-authtoken](https://dashboard.ngrok.com/get-started/your-authtoken), and run: `ngrok config add-authtoken YOUR_TOKEN`.
7. **Start ngrok** – In another terminal: `cd backend && pnpm tunnel` (or `ngrok http 3001`). Copy the **HTTPS** URL (e.g. `https://abc123.ngrok-free.app`).
8. **Interactivity URL** – Slack app → Interactivity & Shortcuts → On → Request URL = `https://<your-ngrok-host>/v1/slack/interactive` (e.g. `https://abc123.ngrok-free.app/v1/slack/interactive`) → Save.
9. **Restart backend** – Restart so it loads env vars. You should *not* see “Slack approval notifications are disabled”.

**Important:** With free ngrok, the URL changes each run. After every new `pnpm tunnel`, update the Interactivity Request URL in Slack (step 8) with the new ngrok URL.

### One-time Slack setup (detailed)

1. **Create a Slack app** at [api.slack.com/apps](https://api.slack.com/apps) → Create New App → From scratch.
2. **Add Bot User** (or use existing): OAuth & Permissions → Scopes → Bot Token Scopes: add `chat:write`, `channels:read` (or `chat:write` only if you use a private channel).
3. **Install to workspace**: Install App → allow; copy the **Bot User OAuth Token** (`xoxb-...`) → set as `SLACK_BOT_TOKEN`.
4. **Signing Secret**: Basic Information → App Credentials → Signing Secret → set as `SLACK_SIGNING_SECRET`.
5. **Channel**: Invite the app to the channel (`/invite @YourApp`). Right‑click the channel → View channel details → copy Channel ID → set as `SLACK_CHANNEL_ID`.
6. **Interactivity** (for Approve/Deny buttons): Interactivity & Shortcuts → Enable; set Request URL to your public URL for `/v1/slack/interactive` (e.g. ngrok or your deployed backend). For local dev without ngrok, you can still create approvals; they’ll appear in the demo UI’s “Pending approvals” section instead of Slack.

Restart the backend after setting the variables. On startup you’ll see either no Slack warning (Slack enabled) or: *"Slack approval notifications are disabled. Set SLACK_BOT_TOKEN, ..."*.

### Enterprise demo with real Slack (ngrok)

To demo **real Slack messages and Approve/Deny buttons** from your laptop:

1. **Start backend and fake CRM** as in Quick Start.
2. **Expose the backend with ngrok** (from repo root or `backend/`):
   ```bash
   cd backend && pnpm tunnel
   ```
   Or run `ngrok http 3001` directly. Note the HTTPS URL (e.g. `https://abc123.ngrok.io`).
3. **Set Slack Interactivity Request URL**: In [api.slack.com/apps](https://api.slack.com/apps) → your app → Interactivity & Shortcuts → set Request URL to:
   `https://<your-ngrok-host>/v1/slack/interactive`
   (e.g. `https://abc123.ngrok.io/v1/slack/interactive`). Save.
4. **Run the demo**: Open the dashboard at `/app/demo`, run **Setup Demo**, then **Stage to Closed-Won**. You should see:
   - A message in your Slack channel with Approve/Deny buttons
   - The demo page showing "Live Slack Approvals" and status updates when you click a button in Slack
5. **Confirm**: Click **Approve** or **Deny** in Slack; the demo UI and receipt will reflect the decision (e.g. "Approved via Slack" on the receipt detail page).

---

## Environment Variables

### Backend (.env)

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Admin API
RELYNT_INTERNAL_ADMIN_KEY=dev-admin-key-change-me

# Receipt signing
RECEIPT_SIGNING_SECRET=your-secret-key

# Slack (optional – required for approval messages in Slack)
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
SLACK_CHANNEL_ID=C0123456789
```

### Frontend (.env.local)

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_ADMIN_KEY=dev-admin-key-change-me
NEXT_PUBLIC_FAKE_CRM_URL=http://localhost:4000
```

### Fake CRM (.env)

```bash
PORT=4000
DEMO_TOOL_API_KEY=demo-api-key-12345
```

---

## Demo Script (Narrative)

Use this script when presenting:

### Introduction (30 seconds)
> "Relynt is an authorization gateway for AI agents. When your AI agent wants to perform a write action - like updating a CRM deal - it goes through Relynt first. Relynt evaluates the request against your policies and creates a signed receipt for every decision."

### Demo Flow (2-3 minutes)

1. **Show the Demo Page**
   > "Here's our dashboard. Let me set up a demo environment."
   > [Click Setup Demo]

2. **Run ALLOW Scenario**
   > "First, let's try a small change - increasing a deal amount by $2,000. Our policy allows changes under $5,000 automatically."
   > [Click Small Amount Change]
   > "See? It was allowed and the CRM was updated. We got a receipt with the tool response."

3. **Run PENDING_APPROVAL Scenario**
   > "Now let's try something riskier - changing a deal to 'closed-won'. This requires human approval."
   > [Click Stage to Closed-Won]
   > "The agent gets back 'pending_approval'. If we had Slack configured, a message would appear for someone to approve or deny."

4. **Run DENY Scenario**
   > "Finally, let's try something forbidden - changing the deal owner."
   > [Click Change Deal Owner]
   > "Denied. Our policy explicitly blocks owner field changes. The AI agent can't do this no matter what."

5. **Show Receipts**
   > "Every request creates a signed receipt. Let's look at one."
   > [Go to Receipts, click on one]
   > "Here's the full timeline: request received, policy evaluated, action taken. The cryptographic signature proves this record hasn't been tampered with."
   > [Click Verify Signature]
   > "Signature valid. This is your audit trail."

### Closing (15 seconds)
> "Relynt gives you control over what your AI agents can do, requires approval for risky actions, and maintains a tamper-proof audit trail. Questions?"

---

## Troubleshooting

### "Failed to fetch receipts"
- Ensure the backend is running on port 3001
- Check that demo tenant is bootstrapped
- Verify `X-Admin-Key` header matches `RELYNT_INTERNAL_ADMIN_KEY`

### "Invalid agent credentials"
- Ensure you're using the correct credential format: `Bearer <agent_id>:<secret>`
- The credential is only shown once on first bootstrap
- Re-bootstrap with `force_recreate: true` to generate new credentials

### "Connector failed"
- Ensure Fake CRM is running on port 4000
- Check the connector config points to correct URL
- Verify API key matches

### Receipts not appearing
- Check Supabase connection
- Ensure RLS policies allow service role access
- Check backend logs for errors

### No approval messages in Slack
The **Interactivity URL** (your ngrok URL) is only used when someone *clicks* Approve/Deny. The approval *message* is sent by the backend when you trigger a pending approval. If no message appears:

1. **Trigger a pending approval** – In the dashboard go to `/app/demo` → **Setup Demo** (if needed) → click **Run Action** on **"Stage to Closed-Won"** (or "Stage to Closed-Lost"). Only that action creates an approval and posts to Slack.
2. **Backend env** – In `backend/.env` you must have all three: `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET`, `SLACK_CHANNEL_ID`. Restart the backend after adding them.
3. **Startup log** – When the backend starts, it should *not* log "Slack approval notifications are disabled". If it does, Slack is not enabled.
4. **App in channel** – In Slack, run `/invite @YourAppName` in the channel so the app can post there. The channel ID in `.env` must match that channel.
5. **Backend logs** – When you click "Stage to Closed-Won", watch the **backend** terminal. If posting fails you’ll see `[Slack] chat.postMessage failed: <error>`. Common errors: `channel_not_found`, `not_in_channel` (invite the app), `invalid_auth` (wrong or revoked token).

---

## Demo Tenant IDs (Deterministic)

| Entity | ID |
|--------|-----|
| Organization | `de000000-0000-4000-a000-000000000001` |
| Agent | `de000000-0000-4000-a000-000000000002` |
| Credential | `de000000-0000-4000-a000-000000000003` |
| Policy | `de000000-0000-4000-a000-000000000004` |
| Policy Version | `de000000-0000-4000-a000-000000000005` |
| Connector | `de000000-0000-4000-a000-000000000006` |
| Connector Secret | `de000000-0000-4000-a000-000000000007` |

These IDs are fixed and idempotent - the bootstrap can be run multiple times safely.

---

## Test Script

Run the automated test script:

```bash
cd backend
./scripts/test-demo-flow.sh
```

This will:
1. Check Fake CRM health
2. Check Gateway health
3. Bootstrap demo tenant
4. Reset Fake CRM data
5. Run all three scenarios
6. Verify receipts

---

## Production Considerations

For production use:
- [ ] Use strong, unique `RELYNT_INTERNAL_ADMIN_KEY`
- [ ] Use proper bcrypt hashing for credentials (already implemented)
- [ ] Configure real Slack workspace
- [ ] Deploy Fake CRM replacement (real CRM connector)
- [ ] Enable HTTPS
- [ ] Set up monitoring and alerting
- [ ] Configure proper CORS origins
