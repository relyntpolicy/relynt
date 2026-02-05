-- =============================================================================
-- Onboarding: Secure RPC to bootstrap organization
-- =============================================================================

-- Create organization with the calling user as owner
-- This function is SECURITY DEFINER to bypass RLS and handle the bootstrap case
-- where the user doesn't yet have any organization membership.
CREATE OR REPLACE FUNCTION create_organization_with_owner(org_name text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_org_id uuid;
  org_slug text;
  current_uid uuid;
BEGIN
  -- Verify caller is authenticated
  current_uid := auth.uid();
  IF current_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required. Please sign in first.';
  END IF;

  -- Validate org name
  IF org_name IS NULL OR length(trim(org_name)) < 2 THEN
    RAISE EXCEPTION 'Organization name must be at least 2 characters.';
  END IF;

  IF length(org_name) > 100 THEN
    RAISE EXCEPTION 'Organization name must be 100 characters or less.';
  END IF;

  -- Generate URL-safe slug from name + random suffix for uniqueness
  org_slug := lower(trim(org_name));
  org_slug := regexp_replace(org_slug, '[^a-z0-9]+', '-', 'g');
  org_slug := regexp_replace(org_slug, '^-+|-+$', '', 'g'); -- trim leading/trailing dashes
  org_slug := left(org_slug, 50) || '-' || left(replace(gen_random_uuid()::text, '-', ''), 8);

  -- Create the organization
  INSERT INTO organizations (name, slug)
  VALUES (trim(org_name), org_slug)
  RETURNING id INTO new_org_id;

  -- Ensure user has a profile (may already exist from auth trigger)
  INSERT INTO profiles (id, display_name)
  VALUES (current_uid, NULL)
  ON CONFLICT (id) DO NOTHING;

  -- Create owner membership
  -- Uses ON CONFLICT in case the on_organization_created trigger already created it
  INSERT INTO memberships (user_id, organization_id, role)
  VALUES (current_uid, new_org_id, 'owner')
  ON CONFLICT (user_id, organization_id)
  DO UPDATE SET role = 'owner'; -- Ensure owner role if somehow already exists

  RETURN new_org_id;
END;
$$;

-- Revoke default public execute and grant only to authenticated users
REVOKE EXECUTE ON FUNCTION create_organization_with_owner(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION create_organization_with_owner(text) FROM anon;
GRANT EXECUTE ON FUNCTION create_organization_with_owner(text) TO authenticated;

COMMENT ON FUNCTION create_organization_with_owner(text) IS
  'Creates a new organization with the calling user as owner. Returns the new organization ID.';
