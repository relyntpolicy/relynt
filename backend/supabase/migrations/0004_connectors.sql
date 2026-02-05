-- =============================================================================
-- Connectors: Enhanced config and secure secret storage
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Add base_url to connectors for HTTP connector configuration
-- -----------------------------------------------------------------------------
ALTER TABLE connectors
  ADD COLUMN IF NOT EXISTS base_url text;

COMMENT ON COLUMN connectors.base_url IS
  'Base URL for HTTP-based connectors (e.g., https://api.example.com)';

-- -----------------------------------------------------------------------------
-- Add last_rotated_at to track secret rotation
-- -----------------------------------------------------------------------------
ALTER TABLE connector_secrets
  ADD COLUMN IF NOT EXISTS last_rotated_at timestamptz;

COMMENT ON COLUMN connector_secrets.last_rotated_at IS
  'Timestamp of last secret rotation. NULL means never rotated since creation.';

-- -----------------------------------------------------------------------------
-- Drop existing SELECT policy that exposes encrypted_value
-- We will replace it with a view-based approach
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS connector_secrets_select ON connector_secrets;

-- -----------------------------------------------------------------------------
-- Create a secure view that exposes only safe metadata
-- Never exposes encrypted_value
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW connector_secrets_info AS
SELECT
  cs.id,
  cs.connector_id,
  cs.organization_id,
  cs.key_name,
  cs.created_at,
  cs.updated_at,
  cs.last_rotated_at,
  TRUE AS secret_exists  -- Indicates a secret is stored
FROM connector_secrets cs;

COMMENT ON VIEW connector_secrets_info IS
  'Safe view of connector secrets metadata. Never exposes actual secret values.';

-- -----------------------------------------------------------------------------
-- Enable RLS on the view (Postgres 15+ supports RLS on views)
-- For older versions, we use security_barrier and function-based access
-- -----------------------------------------------------------------------------

-- Grant access to the view
GRANT SELECT ON connector_secrets_info TO authenticated;

-- Revoke direct access to the base table for non-service roles
-- Service role (used by backend) can still access for encryption/decryption
REVOKE SELECT ON connector_secrets FROM authenticated;
REVOKE SELECT ON connector_secrets FROM anon;

-- -----------------------------------------------------------------------------
-- RLS-like filtering via a security barrier view with SECURITY INVOKER
-- Recreate with security_barrier and security_invoker (Postgres 15+)
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS connector_secrets_info;

-- Function-based approach for flexibility
CREATE OR REPLACE FUNCTION get_connector_secrets_info(p_organization_id uuid DEFAULT NULL)
RETURNS TABLE (
  id uuid,
  connector_id uuid,
  organization_id uuid,
  key_name text,
  created_at timestamptz,
  updated_at timestamptz,
  last_rotated_at timestamptz,
  secret_exists boolean
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    cs.id,
    cs.connector_id,
    cs.organization_id,
    cs.key_name,
    cs.created_at,
    cs.updated_at,
    cs.last_rotated_at,
    TRUE AS secret_exists
  FROM connector_secrets cs
  WHERE cs.organization_id IN (SELECT current_organization_ids())
    AND (p_organization_id IS NULL OR cs.organization_id = p_organization_id)
$$;

GRANT EXECUTE ON FUNCTION get_connector_secrets_info(uuid) TO authenticated;

COMMENT ON FUNCTION get_connector_secrets_info(uuid) IS
  'Get connector secrets metadata for organizations the user belongs to. Never exposes secret values.';

-- View using SECURITY INVOKER (Postgres 15+)
CREATE VIEW connector_secrets_info
WITH (security_barrier = true, security_invoker = true)
AS
SELECT
  cs.id,
  cs.connector_id,
  cs.organization_id,
  cs.key_name,
  cs.created_at,
  cs.updated_at,
  cs.last_rotated_at,
  TRUE AS secret_exists
FROM connector_secrets cs
WHERE cs.organization_id IN (SELECT current_organization_ids());

GRANT SELECT ON connector_secrets_info TO authenticated;

COMMENT ON VIEW connector_secrets_info IS
  'Safe view of connector secrets metadata. Never exposes actual secret values.';

-- -----------------------------------------------------------------------------
-- Function to check if a specific secret exists for a connector
-- Safe for clients to call - returns boolean only
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION connector_has_secret(
  p_connector_id uuid,
  p_key_name text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM connector_secrets
    WHERE connector_id = p_connector_id
      AND key_name = p_key_name
      AND organization_id IN (SELECT current_organization_ids())
  )
$$;

GRANT EXECUTE ON FUNCTION connector_has_secret(uuid, text) TO authenticated;

COMMENT ON FUNCTION connector_has_secret(uuid, text) IS
  'Check if a secret exists for a connector. Returns boolean, never the secret value.';

-- -----------------------------------------------------------------------------
-- Function to store/rotate a secret (admin only)
-- Encrypts the value before storage
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION upsert_connector_secret(
  p_connector_id uuid,
  p_key_name text,
  p_secret_value text,
  p_encryption_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_id uuid;
  v_secret_id uuid;
BEGIN
  -- Get connector's organization and verify admin access
  SELECT c.organization_id INTO v_org_id
  FROM connectors c
  WHERE c.id = p_connector_id;

  IF v_org_id IS NULL THEN
    RAISE EXCEPTION 'Connector not found';
  END IF;

  IF NOT is_org_admin(v_org_id) THEN
    RAISE EXCEPTION 'Admin access required to manage secrets';
  END IF;

  -- Upsert the secret with encryption
  INSERT INTO connector_secrets (
    connector_id,
    organization_id,
    key_name,
    encrypted_value,
    last_rotated_at
  )
  VALUES (
    p_connector_id,
    v_org_id,
    p_key_name,
    extensions.pgp_sym_encrypt(p_secret_value, p_encryption_key),
    NOW()
  )
  ON CONFLICT (connector_id, key_name)
  DO UPDATE SET
    encrypted_value = extensions.pgp_sym_encrypt(p_secret_value, p_encryption_key),
    last_rotated_at = NOW(),
    updated_at = NOW()
  RETURNING id INTO v_secret_id;

  RETURN v_secret_id;
END;
$$;

-- Only admins should call this, but the function itself checks permissions
GRANT EXECUTE ON FUNCTION upsert_connector_secret(uuid, text, text, text) TO authenticated;

COMMENT ON FUNCTION upsert_connector_secret(uuid, text, text, text) IS
  'Create or rotate a connector secret. Encrypts value at rest. Admin only.';

-- -----------------------------------------------------------------------------
-- Function to delete a secret (admin only)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION delete_connector_secret(
  p_connector_id uuid,
  p_key_name text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_id uuid;
  v_deleted boolean;
BEGIN
  -- Get connector's organization and verify admin access
  SELECT c.organization_id INTO v_org_id
  FROM connectors c
  WHERE c.id = p_connector_id;

  IF v_org_id IS NULL THEN
    RAISE EXCEPTION 'Connector not found';
  END IF;

  IF NOT is_org_admin(v_org_id) THEN
    RAISE EXCEPTION 'Admin access required to manage secrets';
  END IF;

  DELETE FROM connector_secrets
  WHERE connector_id = p_connector_id
    AND key_name = p_key_name;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted > 0;
END;
$$;

GRANT EXECUTE ON FUNCTION delete_connector_secret(uuid, text) TO authenticated;

COMMENT ON FUNCTION delete_connector_secret(uuid, text) IS
  'Delete a connector secret. Admin only.';

-- -----------------------------------------------------------------------------
-- Internal function for backend to decrypt secrets (service role only)
-- This should ONLY be called by the backend service, never exposed to clients
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_decrypted_secret(
  p_connector_id uuid,
  p_key_name text,
  p_encryption_key text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_encrypted bytea;
  v_decrypted text;
BEGIN
  SELECT encrypted_value INTO v_encrypted
  FROM connector_secrets
  WHERE connector_id = p_connector_id
    AND key_name = p_key_name;

  IF v_encrypted IS NULL THEN
    RETURN NULL;
  END IF;

  v_decrypted := extensions.pgp_sym_decrypt(v_encrypted, p_encryption_key);
  RETURN v_decrypted;
END;
$$;

-- IMPORTANT: Only grant to service_role, NOT to authenticated users
REVOKE EXECUTE ON FUNCTION get_decrypted_secret(uuid, text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION get_decrypted_secret(uuid, text, text) FROM authenticated;
REVOKE EXECUTE ON FUNCTION get_decrypted_secret(uuid, text, text) FROM anon;
-- service_role inherits from postgres and can execute

COMMENT ON FUNCTION get_decrypted_secret(uuid, text, text) IS
  'INTERNAL: Decrypt a connector secret. Only callable by service_role (backend).';

-- -----------------------------------------------------------------------------
-- Index for faster secret lookups
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_connector_secrets_connector_key
  ON connector_secrets(connector_id, key_name);
