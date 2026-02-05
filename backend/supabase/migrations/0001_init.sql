-- =============================================================================
-- Relynt v0 Database Schema
-- Multi-tenant authorization gateway with signed receipts
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE membership_role AS ENUM ('owner', 'admin', 'viewer');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'denied', 'expired');
CREATE TYPE decision_type AS ENUM ('allow', 'deny', 'pending_approval');
CREATE TYPE risk_level AS ENUM ('low', 'medium', 'high');

-- =============================================================================
-- TRIGGER FUNCTION: Auto-update updated_at (no table dependencies)
-- =============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- TRIGGER FUNCTION: Prevent updates and deletes on receipts (append-only)
-- =============================================================================

CREATE OR REPLACE FUNCTION prevent_receipt_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Receipts are append-only. UPDATE and DELETE operations are not permitted.';
END;
$$;

-- =============================================================================
-- TABLE: organizations
-- =============================================================================

CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- TABLE: profiles (maps auth.users to display info)
-- =============================================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- TABLE: memberships (user <-> organization with roles)
-- =============================================================================

CREATE TABLE memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role membership_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, organization_id)
);

CREATE TRIGGER memberships_updated_at
  BEFORE UPDATE ON memberships
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_memberships_user_id ON memberships(user_id);
CREATE INDEX idx_memberships_organization_id ON memberships(organization_id);
CREATE INDEX idx_memberships_user_org ON memberships(user_id, organization_id);

-- =============================================================================
-- TABLE: agents
-- =============================================================================

CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER agents_updated_at
  BEFORE UPDATE ON agents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_agents_organization_id ON agents(organization_id);

-- =============================================================================
-- TABLE: agent_credentials (hashed secrets only)
-- =============================================================================

CREATE TABLE agent_credentials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'default',
  credential_hash TEXT NOT NULL, -- bcrypt or similar hash, never plaintext
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER agent_credentials_updated_at
  BEFORE UPDATE ON agent_credentials
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_agent_credentials_agent_id ON agent_credentials(agent_id);
CREATE INDEX idx_agent_credentials_organization_id ON agent_credentials(organization_id);

-- =============================================================================
-- TABLE: policies
-- =============================================================================

CREATE TABLE policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER policies_updated_at
  BEFORE UPDATE ON policies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_policies_organization_id ON policies(organization_id);
CREATE INDEX idx_policies_org_active ON policies(organization_id, is_active);

-- =============================================================================
-- TABLE: policy_versions (versioned policy content)
-- =============================================================================

CREATE TABLE policy_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  policy_id UUID NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  content JSONB NOT NULL, -- The actual policy rules
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(policy_id, version)
);

CREATE INDEX idx_policy_versions_policy_id ON policy_versions(policy_id);
CREATE INDEX idx_policy_versions_organization_id ON policy_versions(organization_id);
CREATE INDEX idx_policy_versions_published ON policy_versions(policy_id, is_published) WHERE is_published = TRUE;

-- =============================================================================
-- TABLE: connectors
-- =============================================================================

CREATE TABLE connectors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- e.g., 'http', 'salesforce', 'hubspot'
  config JSONB NOT NULL DEFAULT '{}', -- Non-secret configuration
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER connectors_updated_at
  BEFORE UPDATE ON connectors
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_connectors_organization_id ON connectors(organization_id);
CREATE INDEX idx_connectors_org_active ON connectors(organization_id, is_active);

-- =============================================================================
-- TABLE: connector_secrets (encrypted using pgcrypto)
-- =============================================================================

CREATE TABLE connector_secrets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connector_id UUID NOT NULL REFERENCES connectors(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  key_name TEXT NOT NULL,
  encrypted_value BYTEA NOT NULL, -- Encrypted with pgcrypto pgp_sym_encrypt
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(connector_id, key_name)
);

CREATE TRIGGER connector_secrets_updated_at
  BEFORE UPDATE ON connector_secrets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_connector_secrets_connector_id ON connector_secrets(connector_id);
CREATE INDEX idx_connector_secrets_organization_id ON connector_secrets(organization_id);

-- =============================================================================
-- TABLE: approvals
-- =============================================================================

CREATE TABLE approvals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  payload JSONB,
  risk_level risk_level NOT NULL DEFAULT 'medium',
  status approval_status NOT NULL DEFAULT 'pending',
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  decided_at TIMESTAMPTZ,
  decided_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  decision_reason TEXT,
  slack_channel_id TEXT,
  slack_message_ts TEXT,
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER approvals_updated_at
  BEFORE UPDATE ON approvals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_approvals_organization_id ON approvals(organization_id);
CREATE INDEX idx_approvals_agent_id ON approvals(agent_id);
CREATE INDEX idx_approvals_status ON approvals(status);
CREATE INDEX idx_approvals_status_created ON approvals(status, created_at DESC);
CREATE INDEX idx_approvals_org_status ON approvals(organization_id, status);
CREATE INDEX idx_approvals_idempotency ON approvals(organization_id, idempotency_key) WHERE idempotency_key IS NOT NULL;

-- =============================================================================
-- TABLE: receipts (append-only audit log)
-- =============================================================================

CREATE TABLE receipts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT, -- Prevent org deletion if receipts exist
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE RESTRICT, -- Prevent agent deletion if receipts exist
  instance_id TEXT NOT NULL,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  decision decision_type NOT NULL,
  risk_level risk_level NOT NULL,
  policy_version TEXT NOT NULL, -- String reference to policy version used
  request_hash TEXT NOT NULL, -- SHA-256 of canonical request JSON
  response_hash TEXT, -- SHA-256 of tool response (if any)
  approval_id UUID REFERENCES approvals(id) ON DELETE RESTRICT,
  approver_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  signature TEXT NOT NULL, -- HMAC-SHA256 signature for v0
  idempotency_key TEXT,
  metadata JSONB, -- Additional context if needed
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  -- No updated_at: receipts are immutable
);

-- Prevent UPDATE and DELETE on receipts
CREATE TRIGGER receipts_prevent_update
  BEFORE UPDATE ON receipts
  FOR EACH ROW
  EXECUTE FUNCTION prevent_receipt_modification();

CREATE TRIGGER receipts_prevent_delete
  BEFORE DELETE ON receipts
  FOR EACH ROW
  EXECUTE FUNCTION prevent_receipt_modification();

-- Indexes for common receipt queries
CREATE INDEX idx_receipts_organization_id ON receipts(organization_id);
CREATE INDEX idx_receipts_org_created ON receipts(organization_id, created_at DESC);
CREATE INDEX idx_receipts_agent_id ON receipts(agent_id);
CREATE INDEX idx_receipts_agent_created ON receipts(agent_id, created_at DESC);
CREATE INDEX idx_receipts_approval_id ON receipts(approval_id) WHERE approval_id IS NOT NULL;
CREATE INDEX idx_receipts_idempotency ON receipts(organization_id, idempotency_key) WHERE idempotency_key IS NOT NULL;

-- =============================================================================
-- HELPER FUNCTIONS (after tables exist)
-- =============================================================================

-- Get current authenticated user ID
CREATE OR REPLACE FUNCTION current_user_id()
RETURNS UUID
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT auth.uid()
$$;

-- Get all organization IDs the current user belongs to
CREATE OR REPLACE FUNCTION current_organization_ids()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id
  FROM public.memberships
  WHERE user_id = auth.uid()
$$;

-- Check if current user is admin (or owner) of a specific organization
CREATE OR REPLACE FUNCTION is_org_admin(org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships
    WHERE user_id = auth.uid()
      AND organization_id = org_id
      AND role IN ('owner', 'admin')
  )
$$;

-- Check if current user is owner of a specific organization
CREATE OR REPLACE FUNCTION is_org_owner(org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships
    WHERE user_id = auth.uid()
      AND organization_id = org_id
      AND role = 'owner'
  )
$$;

-- Check if current user is a member of a specific organization
CREATE OR REPLACE FUNCTION is_org_member(org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships
    WHERE user_id = auth.uid()
      AND organization_id = org_id
  )
$$;

-- Encrypt connector secret
-- Usage: SELECT encrypt_secret('my-secret-value', 'encryption-key');
CREATE OR REPLACE FUNCTION encrypt_secret(secret TEXT, encryption_key TEXT)
RETURNS BYTEA
LANGUAGE sql
IMMUTABLE
SET search_path = public, extensions
AS $$
  SELECT extensions.pgp_sym_encrypt(secret, encryption_key)
$$;

-- Decrypt connector secret
-- Usage: SELECT decrypt_secret(encrypted_value, 'encryption-key');
CREATE OR REPLACE FUNCTION decrypt_secret(encrypted BYTEA, encryption_key TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public, extensions
AS $$
  SELECT extensions.pgp_sym_decrypt(encrypted, encryption_key)
$$;

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE connectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE connector_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- RLS POLICIES: organizations
-- =============================================================================

-- Users can view organizations they belong to
CREATE POLICY organizations_select ON organizations
  FOR SELECT
  USING (id IN (SELECT current_organization_ids()));

-- Only owners can update their organization
CREATE POLICY organizations_update ON organizations
  FOR UPDATE
  USING (is_org_owner(id))
  WITH CHECK (is_org_owner(id));

-- Only owners can delete their organization (but receipts will block this via FK)
CREATE POLICY organizations_delete ON organizations
  FOR DELETE
  USING (is_org_owner(id));

-- Any authenticated user can create an organization (they become owner)
CREATE POLICY organizations_insert ON organizations
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- =============================================================================
-- RLS POLICIES: profiles
-- =============================================================================

-- Users can view profiles of members in their organizations
CREATE POLICY profiles_select ON profiles
  FOR SELECT
  USING (
    id = auth.uid() OR
    id IN (
      SELECT m.user_id FROM memberships m
      WHERE m.organization_id IN (SELECT current_organization_ids())
    )
  );

-- Users can only update their own profile
CREATE POLICY profiles_update ON profiles
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Users can insert their own profile
CREATE POLICY profiles_insert ON profiles
  FOR INSERT
  WITH CHECK (id = auth.uid());

-- =============================================================================
-- RLS POLICIES: memberships
-- =============================================================================

-- Users can view memberships in their organizations
CREATE POLICY memberships_select ON memberships
  FOR SELECT
  USING (organization_id IN (SELECT current_organization_ids()));

-- Only admins/owners can create memberships
CREATE POLICY memberships_insert ON memberships
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Only admins/owners can update memberships
CREATE POLICY memberships_update ON memberships
  FOR UPDATE
  USING (is_org_admin(organization_id))
  WITH CHECK (is_org_admin(organization_id));

-- Only admins/owners can delete memberships
CREATE POLICY memberships_delete ON memberships
  FOR DELETE
  USING (is_org_admin(organization_id));

-- =============================================================================
-- RLS POLICIES: agents
-- =============================================================================

-- All org members can view agents
CREATE POLICY agents_select ON agents
  FOR SELECT
  USING (organization_id IN (SELECT current_organization_ids()));

-- Only admins can create agents
CREATE POLICY agents_insert ON agents
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can update agents
CREATE POLICY agents_update ON agents
  FOR UPDATE
  USING (is_org_admin(organization_id))
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can delete agents
CREATE POLICY agents_delete ON agents
  FOR DELETE
  USING (is_org_admin(organization_id));

-- =============================================================================
-- RLS POLICIES: agent_credentials
-- =============================================================================

-- Only admins can view credentials
CREATE POLICY agent_credentials_select ON agent_credentials
  FOR SELECT
  USING (is_org_admin(organization_id));

-- Only admins can create credentials
CREATE POLICY agent_credentials_insert ON agent_credentials
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can update credentials
CREATE POLICY agent_credentials_update ON agent_credentials
  FOR UPDATE
  USING (is_org_admin(organization_id))
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can delete credentials
CREATE POLICY agent_credentials_delete ON agent_credentials
  FOR DELETE
  USING (is_org_admin(organization_id));

-- =============================================================================
-- RLS POLICIES: policies
-- =============================================================================

-- All org members can view policies
CREATE POLICY policies_select ON policies
  FOR SELECT
  USING (organization_id IN (SELECT current_organization_ids()));

-- Only admins can create policies
CREATE POLICY policies_insert ON policies
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can update policies
CREATE POLICY policies_update ON policies
  FOR UPDATE
  USING (is_org_admin(organization_id))
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can delete policies
CREATE POLICY policies_delete ON policies
  FOR DELETE
  USING (is_org_admin(organization_id));

-- =============================================================================
-- RLS POLICIES: policy_versions
-- =============================================================================

-- All org members can view policy versions
CREATE POLICY policy_versions_select ON policy_versions
  FOR SELECT
  USING (organization_id IN (SELECT current_organization_ids()));

-- Only admins can create policy versions
CREATE POLICY policy_versions_insert ON policy_versions
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Policy versions are immutable after creation (no update policy)

-- Only admins can delete policy versions
CREATE POLICY policy_versions_delete ON policy_versions
  FOR DELETE
  USING (is_org_admin(organization_id));

-- =============================================================================
-- RLS POLICIES: connectors
-- =============================================================================

-- All org members can view connectors
CREATE POLICY connectors_select ON connectors
  FOR SELECT
  USING (organization_id IN (SELECT current_organization_ids()));

-- Only admins can create connectors
CREATE POLICY connectors_insert ON connectors
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can update connectors
CREATE POLICY connectors_update ON connectors
  FOR UPDATE
  USING (is_org_admin(organization_id))
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can delete connectors
CREATE POLICY connectors_delete ON connectors
  FOR DELETE
  USING (is_org_admin(organization_id));

-- =============================================================================
-- RLS POLICIES: connector_secrets
-- =============================================================================

-- Only admins can view secrets
CREATE POLICY connector_secrets_select ON connector_secrets
  FOR SELECT
  USING (is_org_admin(organization_id));

-- Only admins can create secrets
CREATE POLICY connector_secrets_insert ON connector_secrets
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can update secrets
CREATE POLICY connector_secrets_update ON connector_secrets
  FOR UPDATE
  USING (is_org_admin(organization_id))
  WITH CHECK (is_org_admin(organization_id));

-- Only admins can delete secrets
CREATE POLICY connector_secrets_delete ON connector_secrets
  FOR DELETE
  USING (is_org_admin(organization_id));

-- =============================================================================
-- RLS POLICIES: approvals
-- =============================================================================

-- All org members can view approvals
CREATE POLICY approvals_select ON approvals
  FOR SELECT
  USING (organization_id IN (SELECT current_organization_ids()));

-- Service role can insert approvals (agents make requests via backend)
-- Admins can also create approvals for testing
CREATE POLICY approvals_insert ON approvals
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- Admins can update approvals (to record decisions)
CREATE POLICY approvals_update ON approvals
  FOR UPDATE
  USING (is_org_admin(organization_id))
  WITH CHECK (is_org_admin(organization_id));

-- No delete policy - approvals should not be deleted

-- =============================================================================
-- RLS POLICIES: receipts (append-only)
-- =============================================================================

-- All org members can view receipts
CREATE POLICY receipts_select ON receipts
  FOR SELECT
  USING (organization_id IN (SELECT current_organization_ids()));

-- Only service role should insert receipts in production
-- For v0 demo, admins can insert
CREATE POLICY receipts_insert ON receipts
  FOR INSERT
  WITH CHECK (is_org_admin(organization_id));

-- No UPDATE policy - receipts are append-only (enforced by trigger too)
-- No DELETE policy - receipts cannot be deleted (enforced by trigger too)

-- =============================================================================
-- AUTO-CREATE TRIGGERS
-- =============================================================================

-- Create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Add creator as owner when organization is created
CREATE OR REPLACE FUNCTION handle_new_organization()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.memberships (user_id, organization_id, role)
  VALUES (auth.uid(), NEW.id, 'owner');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_organization_created
  AFTER INSERT ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_organization();

-- =============================================================================
-- COMMENTS
-- =============================================================================

COMMENT ON TABLE organizations IS 'Multi-tenant organizations (companies)';
COMMENT ON TABLE profiles IS 'User profile data, linked to Supabase Auth';
COMMENT ON TABLE memberships IS 'User membership in organizations with roles';
COMMENT ON TABLE agents IS 'AI agents registered with Relynt';
COMMENT ON TABLE agent_credentials IS 'Hashed credentials for agent authentication';
COMMENT ON TABLE policies IS 'Policy definitions for action authorization';
COMMENT ON TABLE policy_versions IS 'Versioned policy content (immutable per version)';
COMMENT ON TABLE connectors IS 'External service connectors (e.g., CRM, ticketing)';
COMMENT ON TABLE connector_secrets IS 'Encrypted secrets for connectors';
COMMENT ON TABLE approvals IS 'Human approval requests and decisions';
COMMENT ON TABLE receipts IS 'Append-only audit log of all authorization decisions';

COMMENT ON FUNCTION current_user_id() IS 'Returns the current authenticated user ID';
COMMENT ON FUNCTION current_organization_ids() IS 'Returns all org IDs the current user belongs to';
COMMENT ON FUNCTION is_org_admin(UUID) IS 'Check if current user is admin or owner of org';
COMMENT ON FUNCTION is_org_owner(UUID) IS 'Check if current user is owner of org';
COMMENT ON FUNCTION is_org_member(UUID) IS 'Check if current user is a member of org';
COMMENT ON FUNCTION encrypt_secret(TEXT, TEXT) IS 'Encrypt a secret using pgcrypto';
COMMENT ON FUNCTION decrypt_secret(BYTEA, TEXT) IS 'Decrypt a secret using pgcrypto';
