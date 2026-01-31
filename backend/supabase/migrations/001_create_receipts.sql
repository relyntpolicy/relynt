-- Create receipts table for Relynt v0
CREATE TABLE receipts (
  receipt_id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  agent_id TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('allow', 'deny', 'pending_approval')),
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
  request_hash TEXT NOT NULL,
  response_hash TEXT,
  approver TEXT,
  signature TEXT NOT NULL,
  payload JSONB NOT NULL,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for querying by agent
CREATE INDEX idx_receipts_agent ON receipts (agent_id, instance_id);

-- Index for querying by timestamp
CREATE INDEX idx_receipts_timestamp ON receipts (timestamp DESC);

-- Index for querying by action/resource
CREATE INDEX idx_receipts_action_resource ON receipts (action, resource);
