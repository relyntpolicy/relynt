# Fake CRM

A minimal fake CRM HTTP service for Relynt demos. Provides deterministic endpoints for testing the gateway's connector execution.

## Quick Start

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Or build and run
npm run build
npm start
```

The service starts on `http://localhost:4000` by default.

## Configuration

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `PORT` | `4000` | Server port |
| `HOST` | `0.0.0.0` | Server host |
| `DEMO_TOOL_API_KEY` | `demo-api-key-12345` | API key for authentication |

## API Endpoints

All endpoints (except `/health`) require authentication via:
- Header: `X-API-Key: <your-api-key>`
- Or: `Authorization: Bearer <your-api-key>`

### Health Check
```bash
GET /health
```
No authentication required.

### List Deals
```bash
curl http://localhost:4000/deals \
  -H "X-API-Key: demo-api-key-12345"
```

Response:
```json
{
  "deals": [
    {
      "id": "1",
      "name": "Acme Corp Enterprise Deal",
      "stage": "negotiation",
      "amount": 50000,
      "owner": "alice@company.com",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 3
}
```

### Get Single Deal
```bash
curl http://localhost:4000/deals/1 \
  -H "X-API-Key: demo-api-key-12345"
```

### Update Deal
```bash
curl -X POST http://localhost:4000/deals/1 \
  -H "X-API-Key: demo-api-key-12345" \
  -H "Content-Type: application/json" \
  -d '{"amount": 75000, "stage": "closed-won"}'
```

Response:
```json
{
  "success": true,
  "deal": {
    "id": "1",
    "name": "Acme Corp Enterprise Deal",
    "stage": "closed-won",
    "amount": 75000,
    "owner": "alice@company.com",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:01.000Z"
  },
  "changes": {
    "amount": { "from": 50000, "to": 75000 },
    "stage": { "from": "negotiation", "to": "closed-won" }
  }
}
```

### Reset Data
```bash
curl -X POST http://localhost:4000/reset \
  -H "X-API-Key: demo-api-key-12345"
```

## Seed Data

On startup (and after `/reset`), the service seeds 3 deals:

| ID | Name | Stage | Amount | Owner |
|----|------|-------|--------|-------|
| 1 | Acme Corp Enterprise Deal | negotiation | $50,000 | alice@company.com |
| 2 | TechStart Pilot Program | qualification | $15,000 | bob@company.com |
| 3 | Global Industries Expansion | proposal | $120,000 | carol@company.com |

---

## Configuring Relynt Connector

To connect Relynt gateway to this fake CRM, create a connector with this configuration:

### 1. Create Connector via Internal Admin API

```bash
# First, bootstrap demo data for your org (if not done)
curl -X POST http://localhost:3001/internal/bootstrap-demo \
  -H "X-Admin-Key: your-admin-key" \
  -H "Content-Type: application/json" \
  -d '{"org_id": "your-org-id"}'
```

### 2. Or Manually Configure Connector

Create a connector in Supabase with this config:

```json
{
  "actions": {
    "update_deal": {
      "method": "POST",
      "path": "/deals/{resource_id}"
    },
    "get_deal": {
      "method": "GET",
      "path": "/deals/{resource_id}"
    }
  },
  "auth": {
    "type": "bearer",
    "secret_key": "api_key"
  },
  "timeout_ms": 30000
}
```

With:
- `base_url`: `http://localhost:4000` (or your deployed URL)
- `connector_secrets.api_key`: `demo-api-key-12345`

### 3. Test the Full Flow

```bash
# Call the Relynt gateway (which will call the fake CRM)
curl -X POST http://localhost:3001/v1/agent-tool-call \
  -H "Authorization: Bearer <agent_id>:<agent_secret>" \
  -H "Content-Type: application/json" \
  -d '{
    "instance_id": "test-1",
    "action": "update_deal",
    "resource": "crm:deal:1",
    "payload": {
      "amount": 55000,
      "previous_amount": 50000
    }
  }'
```

---

## Railway Deployment (Optional)

For cloud demos, deploy to Railway:

```bash
# From this directory
cd backend/tools/fake-crm

# Install Railway CLI if needed
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up

# Set environment variables
railway variables set DEMO_TOOL_API_KEY=your-secure-api-key
```

Then update your Relynt connector's `base_url` to the Railway URL.

---

## Local Development with Relynt

Run both services:

**Terminal 1 - Fake CRM:**
```bash
cd backend/tools/fake-crm
npm run dev
```

**Terminal 2 - Relynt Gateway:**
```bash
cd backend
pnpm dev
```

The Fake CRM runs on port 4000, Relynt on port 3001.
