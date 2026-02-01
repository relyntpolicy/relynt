# Relynt

Authorization + approvals + signed-receipts gateway for AI agent write actions.

## Requirements
- Node.js >= 20
- pnpm (used in `backend/` and `frontend/`)

## Run the backend (Fastify API)
1) Install dependencies:
```bash
cd backend
pnpm install
```

2) Set required environment variables (no `.env` loader is configured):
```bash
export SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
export SUPABASE_SERVICE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"
export RECEIPT_SIGNING_SECRET="at-least-32-characters-long-secret"
export SLACK_BOT_TOKEN="xoxb-your-slack-bot-token"
export SLACK_SIGNING_SECRET="your-slack-signing-secret"
export SLACK_CHANNEL_ID="C0123456789"
```

3) Start the API (defaults to `HOST=0.0.0.0`, `PORT=3000`):
```bash
pnpm dev
```

Optional overrides:
```bash
export HOST="127.0.0.1"
export PORT="3001"
```

## Run the frontend (Next.js)
1) Install dependencies:
```bash
cd frontend
pnpm install
```

2) Start the dev server (defaults to port 3000):
```bash
pnpm dev
```