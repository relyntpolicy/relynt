import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Share auth cookies across *.relyntpolicy.com subdomains */
const COOKIE_DOMAIN = process.env.NODE_ENV === "production" ? ".relyntpolicy.com" : undefined;

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, {
                ...options,
                ...(COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
              })
            );
          } catch {
            // setAll can be called from a Server Component where cookies
            // cannot be set. This is safe to ignore if middleware refreshes
            // sessions.
          }
        },
      },
    }
  );
}
