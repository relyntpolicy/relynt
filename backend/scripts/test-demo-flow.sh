#!/bin/bash
# ============================================================================
# Test Demo Flow
#
# This script tests the full flow: Gateway → Connector → Fake CRM
#
# Prerequisites:
#   1. Fake CRM running on port 4000
#   2. Relynt Gateway running on port 3001
#   3. Demo tenant bootstrapped
#
# Usage:
#   cd backend && ./scripts/test-demo-flow.sh
#
# Loads RELYNT_INTERNAL_ADMIN_KEY from repo root .env if not set.
# ============================================================================

set -e

# Load .env from repo root so ADMIN_KEY matches backend (when run as: cd backend && ./scripts/test-demo-flow.sh)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
if [ -z "${RELYNT_INTERNAL_ADMIN_KEY:-}" ] && [ -f "$REPO_ROOT/.env" ]; then
  set -a
  # shellcheck source=/dev/null
  source "$REPO_ROOT/.env"
  set +a
fi

GATEWAY_URL="${GATEWAY_URL:-http://localhost:3001}"
FAKE_CRM_URL="${FAKE_CRM_URL:-http://localhost:4000}"
ADMIN_KEY="${RELYNT_INTERNAL_ADMIN_KEY:-}"
if [ -z "$ADMIN_KEY" ]; then
  echo "RELYNT_INTERNAL_ADMIN_KEY is not set. Add it to the repo root .env (or export it) so it matches the backend."
  exit 1
fi

# Demo credentials (deterministic from bootstrap)
DEMO_AGENT_ID="de000000-0000-4000-a000-000000000002"
# The credential secret is derived from the agent ID SHA256 (first 32 chars)
# Using openssl for cross-platform compatibility
DEMO_CREDENTIAL="rlyt_demo_$(echo -n 'de000000-0000-4000-a000-000000000002' | openssl dgst -sha256 | sed 's/.*= //' | cut -c1-32)"

echo "=============================================="
echo "RELYNT DEMO FLOW TEST"
echo "=============================================="
echo ""
echo "Gateway URL:   $GATEWAY_URL"
echo "Fake CRM URL:  $FAKE_CRM_URL"
echo "Agent ID:      $DEMO_AGENT_ID"
echo "Credential:    ${DEMO_CREDENTIAL:0:20}..."
echo ""

# Step 1: Check Fake CRM is running
echo "1. Checking Fake CRM health..."
if ! curl -sf "$FAKE_CRM_URL/health" > /dev/null; then
  echo "   ❌ Fake CRM is not running at $FAKE_CRM_URL"
  echo "   Run: cd backend/tools/fake-crm && npm run dev"
  exit 1
fi
echo "   ✅ Fake CRM is healthy"

# Step 2: Check Gateway is running
echo ""
echo "2. Checking Gateway health..."
if ! curl -sf "$GATEWAY_URL/health" > /dev/null; then
  echo "   ❌ Gateway is not running at $GATEWAY_URL"
  echo "   Run: cd backend && pnpm dev"
  exit 1
fi
echo "   ✅ Gateway is healthy"

# Step 3: Bootstrap demo tenant
echo ""
echo "3. Bootstrapping demo tenant..."
BOOTSTRAP_RESULT=$(curl -sf -X POST "$GATEWAY_URL/internal/demo/bootstrap" \
  -H "X-Admin-Key: $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"fakeCrmUrl\": \"$FAKE_CRM_URL\"}" 2>&1) || true

if echo "$BOOTSTRAP_RESULT" | grep -q '"success":true'; then
  echo "   ✅ Demo tenant ready"

  # Check if credential was returned (first time only)
  if echo "$BOOTSTRAP_RESULT" | grep -q '"agent_credential"'; then
    DEMO_CREDENTIAL=$(echo "$BOOTSTRAP_RESULT" | grep -o '"agent_credential":"[^"]*"' | cut -d'"' -f4)
    echo "   📌 New credential: $DEMO_CREDENTIAL"
  fi
else
  echo "   ⚠️  Bootstrap result: $BOOTSTRAP_RESULT"
fi

# Step 4: Reset Fake CRM data
echo ""
echo "4. Resetting Fake CRM to seed state..."
curl -sf -X POST "$FAKE_CRM_URL/reset" \
  -H "X-API-Key: demo-api-key-12345" > /dev/null
echo "   ✅ Fake CRM reset"

# Step 5: Show current deals
echo ""
echo "5. Current deals in Fake CRM:"
curl -s "$FAKE_CRM_URL/deals" \
  -H "X-API-Key: demo-api-key-12345" | jq '.deals[] | {id, name, stage, amount}'

# Step 6: Test ALLOW flow (small amount change)
echo ""
echo "=============================================="
echo "TEST CASE A: ALLOW (amount change ≤ \$5000)"
echo "=============================================="
echo ""
echo "Request: Update deal 1 amount from \$50000 to \$52000 (delta: \$2000)"
echo ""

ALLOW_RESULT=$(curl -sf -X POST "$GATEWAY_URL/v1/agent-tool-call" \
  -H "Authorization: Bearer $DEMO_AGENT_ID:$DEMO_CREDENTIAL" \
  -H "Content-Type: application/json" \
  -d '{
    "instance_id": "demo-test-allow",
    "action": "update_deal",
    "resource": "crm:deal:1",
    "payload": {
      "amount": 52000,
      "previous_amount": 50000
    }
  }' 2>&1) || echo "Request failed"

echo "Response:"
echo "$ALLOW_RESULT" | jq '.' 2>/dev/null || echo "$ALLOW_RESULT"

DECISION=$(echo "$ALLOW_RESULT" | jq -r '.decision' 2>/dev/null)
if [ "$DECISION" = "allow" ]; then
  echo ""
  echo "✅ Decision: ALLOW (as expected)"
else
  echo ""
  echo "❌ Expected ALLOW, got: $DECISION"
fi

# Step 7: Test PENDING_APPROVAL flow (stage change to closed-won)
echo ""
echo "=============================================="
echo "TEST CASE B: PENDING_APPROVAL (stage → closed-won)"
echo "=============================================="
echo ""
echo "Request: Update deal 2 stage to 'closed-won'"
echo ""

PENDING_RESULT=$(curl -sf -X POST "$GATEWAY_URL/v1/agent-tool-call" \
  -H "Authorization: Bearer $DEMO_AGENT_ID:$DEMO_CREDENTIAL" \
  -H "Content-Type: application/json" \
  -d '{
    "instance_id": "demo-test-pending",
    "action": "update_deal",
    "resource": "crm:deal:2",
    "payload": {
      "stage": "closed-won"
    }
  }' 2>&1) || echo "Request failed"

echo "Response:"
echo "$PENDING_RESULT" | jq '.' 2>/dev/null || echo "$PENDING_RESULT"

DECISION=$(echo "$PENDING_RESULT" | jq -r '.decision' 2>/dev/null)
if [ "$DECISION" = "pending_approval" ]; then
  echo ""
  echo "✅ Decision: PENDING_APPROVAL (as expected)"
  APPROVAL_ID=$(echo "$PENDING_RESULT" | jq -r '.approval_id' 2>/dev/null)
  echo "   Approval ID: $APPROVAL_ID"
else
  echo ""
  echo "❌ Expected PENDING_APPROVAL, got: $DECISION"
fi

# Step 8: Test DENY flow (owner field)
echo ""
echo "=============================================="
echo "TEST CASE C: DENY (updating owner field)"
echo "=============================================="
echo ""
echo "Request: Update deal 3 owner"
echo ""

DENY_RESULT=$(curl -sf -X POST "$GATEWAY_URL/v1/agent-tool-call" \
  -H "Authorization: Bearer $DEMO_AGENT_ID:$DEMO_CREDENTIAL" \
  -H "Content-Type: application/json" \
  -d '{
    "instance_id": "demo-test-deny",
    "action": "update_deal",
    "resource": "crm:deal:3",
    "payload": {
      "owner": "new-owner@company.com"
    }
  }' 2>&1) || echo "Request failed"

echo "Response:"
echo "$DENY_RESULT" | jq '.' 2>/dev/null || echo "$DENY_RESULT"

DECISION=$(echo "$DENY_RESULT" | jq -r '.decision' 2>/dev/null)
if [ "$DECISION" = "deny" ]; then
  echo ""
  echo "✅ Decision: DENY (as expected)"
else
  echo ""
  echo "❌ Expected DENY, got: $DECISION"
fi

# Step 9: Verify receipts were created
echo ""
echo "=============================================="
echo "RECEIPTS"
echo "=============================================="
echo ""

# Get receipt IDs from the responses
ALLOW_RECEIPT=$(echo "$ALLOW_RESULT" | jq -r '.receipt_id' 2>/dev/null)
PENDING_RECEIPT=$(echo "$PENDING_RESULT" | jq -r '.receipt_id' 2>/dev/null)
DENY_RECEIPT=$(echo "$DENY_RESULT" | jq -r '.receipt_id' 2>/dev/null)

echo "Created receipts:"
echo "  - ALLOW:    $ALLOW_RECEIPT"
echo "  - PENDING:  $PENDING_RECEIPT"
echo "  - DENY:     $DENY_RECEIPT"

# Verify first receipt
if [ "$ALLOW_RECEIPT" != "null" ] && [ -n "$ALLOW_RECEIPT" ]; then
  echo ""
  echo "Fetching ALLOW receipt..."
  curl -s "$GATEWAY_URL/v1/receipts/$ALLOW_RECEIPT" | jq '{id, decision, action, resource, risk_level}'

  echo ""
  echo "Verifying receipt signature..."
  curl -s "$GATEWAY_URL/v1/receipts/$ALLOW_RECEIPT/verify" | jq '.'
fi

echo ""
echo "=============================================="
echo "DEMO FLOW TEST COMPLETE"
echo "=============================================="
