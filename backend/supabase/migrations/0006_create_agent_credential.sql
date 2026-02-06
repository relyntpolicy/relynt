-- =============================================================================
-- create_agent_credential: Insert a new agent credential with hashed secret
-- Used by demo bootstrap and dashboard; callable by service_role (backend).
-- =============================================================================

DROP FUNCTION IF EXISTS create_agent_credential(uuid, uuid, text, text);

CREATE OR REPLACE FUNCTION create_agent_credential(
  p_agent_id uuid,
  p_organization_id uuid,
  p_name text,
  p_secret text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_hash text;
BEGIN
  -- Hash the secret (bcrypt)
  v_hash := hash_agent_secret(p_secret);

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
    p_organization_id,
    COALESCE(p_name, 'default'),
    v_hash,
    TRUE,
    NOW(),
    NOW()
  );
END;
$$;

-- Backend (service_role) can call this; do not grant to authenticated so dashboard uses backend
COMMENT ON FUNCTION create_agent_credential(uuid, uuid, text, text) IS
  'INTERNAL: Create an agent credential with hashed secret. Used by backend for demo bootstrap and credential creation.';
