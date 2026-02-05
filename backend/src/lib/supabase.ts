import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config.js';

/**
 * Admin Supabase client using secret key (sb_secret_...)
 * - Bypasses RLS completely
 * - Use for server-side operations that need full access
 * - NEVER expose this client to user requests directly
 */
export const supabaseAdmin = createClient(
  config.SUPABASE_URL,
  config.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

/**
 * Publishable client for operations that respect RLS
 * Uses the publishable key (sb_publishable_...) for client-side style operations
 */
export const supabasePublic = createClient(
  config.SUPABASE_URL,
  config.SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

/**
 * Create a Supabase client that uses a user's access token for RLS-protected queries
 * - Respects Row Level Security policies
 * - Use for dashboard/user-facing requests
 *
 * @param accessToken - The user's access token from the Authorization header
 * @returns Supabase client scoped to the user's permissions
 */
export function createUserClient(accessToken: string): SupabaseClient {
  return createClient(
    config.SUPABASE_URL,
    config.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    }
  );
}

/**
 * Verify a user's access token using Supabase Auth API
 * This is the recommended approach with the new key system
 */
export async function verifySupabaseToken(token: string): Promise<JwtPayload | null> {
  try {
    // Use the admin client to verify the token via Supabase Auth API
    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data.user) {
      return null;
    }

    // Convert user data to JwtPayload format for compatibility
    return {
      sub: data.user.id,
      email: data.user.email,
      role: data.user.role ?? 'authenticated',
      aud: 'authenticated',
      iat: Math.floor(new Date(data.user.created_at).getTime() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600, // Token is valid if getUser succeeds
      iss: config.SUPABASE_URL,
      app_metadata: data.user.app_metadata,
      user_metadata: data.user.user_metadata,
    };
  } catch {
    return null;
  }
}

// Alias for backward compatibility
export const verifySupabaseJwt = verifySupabaseToken;

/**
 * JWT payload structure from Supabase
 */
export interface JwtPayload {
  sub: string;           // User ID
  email?: string;
  role: string;          // 'authenticated' or 'anon'
  aud: string;
  iat: number;
  exp: number;
  iss: string;
  app_metadata?: {
    provider?: string;
    providers?: string[];
  };
  user_metadata?: Record<string, unknown>;
}

// Re-export for backward compatibility
export const supabase = supabaseAdmin;
