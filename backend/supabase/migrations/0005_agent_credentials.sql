-- =============================================================================
-- Agent Credentials: Secure credential rotation and management
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Add revoked_at column to track when credentials were revoked
-- This replaces the is_active boolean with an auditable timestamp
-- -----------------------------------------------------------------------------
ALTER TABLE agent_credentials
  ADD COLUMN IF NOT EXISTS revoked_at timestamptz;

COMMENT ON COLUMN agent_credentials.revoked_at IS
  'Timestamp when credential was revoked. NULL means active.';

-- Create index for finding active credentials
CREATE INDEX IF NOT EXISTS idx_agent_credentials_active
  ON agent_credentials(agent_id)
  WHERE revoked_at IS NULL AND is_active = TRUE;

-- Create index for credential lookups by hash prefix (for verification)
CREATE INDEX IF NOT EXISTS idx_agent_credentials_hash
  ON agent_credentials(credential_hash);

-- -----------------------------------------------------------------------------
-- Type for returning credential rotation result
-- Returns both credential_id and the one-time plaintext secret
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'credential_rotation_result') THEN
    CREATE TYPE credential_rotation_result AS (
      credential_id uuid,
      agent_id uuid,
      secret text,  -- Plaintext secret, shown only once
      created_at timestamptz
    );
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- Function to generate a secure random secret
-- Returns a 32-byte random value encoded as base64 (43 chars)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION generate_agent_secret()
RETURNS text
LANGUAGE sql
VOLATILE
SET search_path = public, extensions
AS $$
  SELECT encode(extensions.gen_random_bytes(32), 'base64')
$$;

COMMENT ON FUNCTION generate_agent_secret() IS
  'Generate a cryptographically secure random secret for agent authentication.';

-- -----------------------------------------------------------------------------
-- Function to hash a secret using bcrypt
-- Uses pgcrypto crypt with blowfish (bf) salt
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION hash_agent_secret(secret text)
RETURNS text
LANGUAGE sql
VOLATILE
SET search_path = public, extensions
AS $$
  SELECT extensions.crypt(secret, extensions.gen_salt('bf', 10))
$$;

COMMENT ON FUNCTION hash_agent_secret(text) IS
  'Hash an agent secret using bcrypt. Never store plaintext secrets.';

-- -----------------------------------------------------------------------------
-- Function to verify a secret against a hash
-- Returns true if the secret matches the stored hash
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION verify_agent_secret(secret text, hash text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public, extensions
AS $$
  SELECT extensions.crypt(secret, hash) = hash
$$;

COMMENT ON FUNCTION verify_agent_secret(text, text) IS
  'Verify an agent secret against a stored bcrypt hash.';

-- -----------------------------------------------------------------------------
-- Main function: Rotate agent credential
-- 1. Revokes all existing active credentials for the agent
-- 2. Generates a new cryptographically secure secret
-- 3. Stores only the bcrypt hash
-- 4. Returns the plaintext secret exactly once
--
-- IMPORTANT: The plaintext secret is returned ONLY from this function call.
-- It is never stored and cannot be retrieved again.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION rotate_agent_credential(p_agent_id uuid)
RETURNS credential_rotation_result
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_org_id uuid;
  v_secret text;
  v_hash text;
  v_credential_id uuid;
  v_created_at timestamptz;
  v_result credential_rotation_result;
BEGIN
  -- Get the agent's organization
  SELECT organization_id INTO v_org_id
  FROM agents
  WHERE id = p_agent_id;

  IF v_org_id IS NULL THEN
    RAISE EXCEPTION 'Agent not found: %', p_agent_id;
  END IF;

  -- Verify caller is an admin of this organization
  IF NOT is_org_admin(v_org_id) THEN
    RAISE EXCEPTION 'Admin access required to rotate agent credentials';
  END IF;

  -- Revoke all existing active credentials for this agent
  UPDATE agent_credentials
  SET
    revoked_at = NOW(),
    is_active = FALSE,
    updated_at = NOW()
  WHERE agent_id = p_agent_id
    AND revoked_at IS NULL
    AND is_active = TRUE;

  -- Generate new secret and hash
  v_secret := generate_agent_secret();
  v_hash := hash_agent_secret(v_secret);
  v_created_at := NOW();

  -- Create new credential
  INSERT INTO agent_credentials (
    agent_id,
    organization_id,
    name,
    credential_hash,
    is_active,
    created_at,
    updated_at
  )
  VALUES (
    p_agent_id,
    v_org_id,
    'api_key',
    v_hash,
    TRUE,
    v_created_at,
    v_created_at
  )
  RETURNING id INTO v_credential_id;

  -- Build and return result with the one-time plaintext secret
  v_result.credential_id := v_credential_id;
  v_result.agent_id := p_agent_id;
  v_result.secret := v_secret;
  v_result.created_at := v_created_at;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION rotate_agent_credential(uuid) TO authenticated;

COMMENT ON FUNCTION rotate_agent_credential(uuid) IS
  'Rotate an agent credential. Revokes existing credentials and returns a new secret.
   IMPORTANT: The returned secret is shown only once and cannot be retrieved again.
   Admin access required.';

-- -----------------------------------------------------------------------------
-- Function to verify an agent's credential (for backend authentication)
-- Returns the agent_id if valid, NULL otherwise
-- Also updates last_used_at
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION verify_agent_credential(
  p_agent_id uuid,
  p_secret text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_credential_id uuid;
  v_hash text;
BEGIN
  -- Find active credential for this agent
  SELECT id, credential_hash INTO v_credential_id, v_hash
  FROM agent_credentials
  WHERE agent_id = p_agent_id
    AND is_active = TRUE
    AND revoked_at IS NULL
    AND (expires_at IS NULL OR expires_at > NOW())
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_credential_id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Verify the secret
  IF NOT verify_agent_secret(p_secret, v_hash) THEN
    RETURN NULL;
  END IF;

  -- Update last_used_at
  UPDATE agent_credentials
  SET last_used_at = NOW()
  WHERE id = v_credential_id;

  RETURN p_agent_id;
END;
$$;

-- Only backend service should call this
REVOKE EXECUTE ON FUNCTION verify_agent_credential(uuid, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION verify_agent_credential(uuid, text) FROM authenticated;
REVOKE EXECUTE ON FUNCTION verify_agent_credential(uuid, text) FROM anon;

COMMENT ON FUNCTION verify_agent_credential(uuid, text) IS
  'INTERNAL: Verify an agent credential. Only callable by service_role (backend).';

-- -----------------------------------------------------------------------------
-- Function to revoke a specific credential (admin only)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION revoke_agent_credential(p_credential_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_id uuid;
  v_updated boolean;
BEGIN
  -- Get the credential's organization
  SELECT organization_id INTO v_org_id
  FROM agent_credentials
  WHERE id = p_credential_id;

  IF v_org_id IS NULL THEN
    RAISE EXCEPTION 'Credential not found';
  END IF;

  -- Verify caller is an admin
  IF NOT is_org_admin(v_org_id) THEN
    RAISE EXCEPTION 'Admin access required to revoke credentials';
  END IF;

  -- Revoke the credential
  UPDATE agent_credentials
  SET
    revoked_at = NOW(),
    is_active = FALSE,
    updated_at = NOW()
  WHERE id = p_credential_id
    AND revoked_at IS NULL;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

GRANT EXECUTE ON FUNCTION revoke_agent_credential(uuid) TO authenticated;

COMMENT ON FUNCTION revoke_agent_credential(uuid) IS
  'Revoke a specific agent credential. Admin access required.';

-- -----------------------------------------------------------------------------
-- Secure view for credential metadata (never exposes hashes)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW agent_credentials_info
WITH (security_barrier = true, security_invoker = true)
AS
SELECT
  ac.id AS credential_id,
  ac.agent_id,
  ac.organization_id,
  ac.name,
  ac.created_at,
  ac.last_used_at,
  ac.expires_at,
  ac.revoked_at,
  ac.is_active,
  (ac.revoked_at IS NULL AND ac.is_active = TRUE) AS is_valid
FROM agent_credentials ac
WHERE ac.organization_id IN (SELECT current_organization_ids());

GRANT SELECT ON agent_credentials_info TO authenticated;

COMMENT ON VIEW agent_credentials_info IS
  'Safe view of agent credentials. Never exposes secret hashes.';

-- -----------------------------------------------------------------------------
-- Drop existing SELECT policy that might expose hashes
-- Viewers should use the view, admins use functions
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS agent_credentials_select ON agent_credentials;

-- Revoke direct SELECT from authenticated users
-- Only service_role should access the base table
REVOKE SELECT ON agent_credentials FROM authenticated;
REVOKE SELECT ON agent_credentials FROM anon;

-- Keep INSERT/UPDATE/DELETE policies for admin functions (they're SECURITY DEFINER anyway)
