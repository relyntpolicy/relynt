/**
 * Organization membership role
 */
export type MembershipRole = 'owner' | 'admin' | 'viewer';

/**
 * User's membership in an organization
 */
export interface Membership {
  id: string;
  user_id: string;
  organization_id: string;
  role: MembershipRole;
  created_at: string;
  updated_at: string;
  organization?: {
    id: string;
    name: string;
    slug: string;
  };
}

/**
 * Current organization context for a request
 */
export interface OrganizationContext {
  /** The current organization ID */
  organizationId: string;
  /** The current organization details */
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  /** User's role in this organization */
  role: MembershipRole;
  /** All memberships for the user */
  memberships: Membership[];
}

/**
 * Authenticated user context
 */
export interface AuthContext {
  /** User ID from Supabase Auth */
  userId: string;
  /** User's email */
  email?: string;
  /** Organization context (if resolved) */
  org: OrganizationContext | null;
}
