-- =============================================================================
-- Receipts & Approvals: Dashboard filtering improvements
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Add 'error' to decision_type enum for failed connector calls
-- -----------------------------------------------------------------------------
ALTER TYPE decision_type ADD VALUE IF NOT EXISTS 'error';

-- -----------------------------------------------------------------------------
-- Add request_summary to approvals for Slack message preview
-- This stores a human-readable summary of what's being requested
-- -----------------------------------------------------------------------------
ALTER TABLE approvals
  ADD COLUMN IF NOT EXISTS request_summary text;

COMMENT ON COLUMN approvals.request_summary IS
  'Human-readable summary of the request for Slack notifications';

-- -----------------------------------------------------------------------------
-- Receipts indexes for dashboard filtering
-- -----------------------------------------------------------------------------

-- Filter by decision outcome (allow/deny/error dashboard panels)
CREATE INDEX IF NOT EXISTS idx_receipts_decision
  ON receipts(decision);

-- Filter by risk level (risk dashboard)
CREATE INDEX IF NOT EXISTS idx_receipts_risk_level
  ON receipts(risk_level);

-- Filter by action type (action analytics)
CREATE INDEX IF NOT EXISTS idx_receipts_action
  ON receipts(action);

-- Filter by resource pattern
CREATE INDEX IF NOT EXISTS idx_receipts_resource
  ON receipts(resource);

-- Dashboard composite: org + decision + date (common dashboard query)
CREATE INDEX IF NOT EXISTS idx_receipts_org_decision_created
  ON receipts(organization_id, decision, created_at DESC);

-- Dashboard composite: org + risk + date (risk monitoring)
CREATE INDEX IF NOT EXISTS idx_receipts_org_risk_created
  ON receipts(organization_id, risk_level, created_at DESC);

-- Dashboard composite: org + action + date (action analytics)
CREATE INDEX IF NOT EXISTS idx_receipts_org_action_created
  ON receipts(organization_id, action, created_at DESC);

-- Agent activity: agent + decision + date
CREATE INDEX IF NOT EXISTS idx_receipts_agent_decision_created
  ON receipts(agent_id, decision, created_at DESC);

-- -----------------------------------------------------------------------------
-- Approvals indexes for dashboard and workflow
-- -----------------------------------------------------------------------------

-- Find approvals by who decided them (approver history)
CREATE INDEX IF NOT EXISTS idx_approvals_decided_by
  ON approvals(decided_by)
  WHERE decided_by IS NOT NULL;

-- Find expiring approvals (cleanup jobs, notifications)
CREATE INDEX IF NOT EXISTS idx_approvals_expires_at
  ON approvals(expires_at)
  WHERE expires_at IS NOT NULL AND status = 'pending';

-- Dashboard: pending approvals by risk level
CREATE INDEX IF NOT EXISTS idx_approvals_pending_risk
  ON approvals(organization_id, risk_level, created_at DESC)
  WHERE status = 'pending';

-- Dashboard: org + status + decided_at for approval history
CREATE INDEX IF NOT EXISTS idx_approvals_org_status_decided
  ON approvals(organization_id, status, decided_at DESC)
  WHERE decided_at IS NOT NULL;

-- Agent approval history
CREATE INDEX IF NOT EXISTS idx_approvals_agent_status_created
  ON approvals(agent_id, status, created_at DESC);

-- -----------------------------------------------------------------------------
-- Verify enum values are complete (informational query, no-op)
-- decision_type: allow, deny, pending_approval, error
-- risk_level: low, medium, high
-- approval_status: pending, approved, denied, expired
-- -----------------------------------------------------------------------------
