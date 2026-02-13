import { NextResponse, type NextRequest } from "next/server";
import { API_URL } from "@/lib/api-url";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_PATHS = ["/", "/login", "/signup", "/admin-signup", "/request-access", "/blog", "/security"];

const APP_DOMAIN = "app.relyntpolicy.com";
const MAIN_DOMAIN = "relyntpolicy.com";

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/blog/")) return true;
  // Static files and API routes
  if (pathname.startsWith("/_next/")) return true;
  if (pathname.startsWith("/api/")) return true;
  if (pathname.startsWith("/images/")) return true;
  if (pathname.includes(".")) return true; // static files
  return false;
}

/** Auth-related paths that must work on the app subdomain */
function isAuthPath(pathname: string): boolean {
  return ["/login", "/signup", "/admin-signup"].includes(pathname);
}

export async function middleware(request: NextRequest) {
  let pathname: string;
  try {
    pathname = request.nextUrl.pathname;
  } catch {
    return NextResponse.next();
  }

  const hostname = request.headers.get("host")?.replace(/:\d+$/, "") ?? "";
  const isAppDomain = hostname === APP_DOMAIN || hostname.startsWith("app.");
  const isMainDomain = !isAppDomain;

  // --- Subdomain routing ---
  // Main site hitting /app/* → redirect to app subdomain (strip /app prefix)
  if (isMainDomain && pathname.startsWith("/app")) {
    const cleanPath = pathname.replace(/^\/app/, "") || "/";
    return NextResponse.redirect(new URL(`https://${APP_DOMAIN}${cleanPath}${request.nextUrl.search}`));
  }

  // Main site hitting /admin/* → redirect to app subdomain
  if (isMainDomain && pathname.startsWith("/admin")) {
    return NextResponse.redirect(new URL(`https://${APP_DOMAIN}${pathname}${request.nextUrl.search}`));
  }

  // App subdomain: rewrite clean URLs to internal /app/* routes
  // e.g. app.relyntpolicy.com/agents → internally serves /app/agents
  if (isAppDomain && !pathname.startsWith("/app") && !pathname.startsWith("/admin") && !isAuthPath(pathname)) {
    // Static assets and API routes pass through
    if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname.startsWith("/images") || pathname.includes(".")) {
      // fall through to normal handling
    } else {
      // Rewrite "/" to "/app" and "/agents" to "/app/agents", etc.
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = `/app${pathname === "/" ? "" : pathname}`;
      return NextResponse.rewrite(rewriteUrl);
    }
  }

  // App subdomain hitting /app/* directly → redirect to clean URL
  if (isAppDomain && pathname.startsWith("/app")) {
    const cleanPath = pathname.replace(/^\/app/, "") || "/";
    return NextResponse.redirect(new URL(`https://${APP_DOMAIN}${cleanPath}${request.nextUrl.search}`));
  }

  try {
    // Skip public paths
    if (isPublicPath(pathname)) {
      const { supabaseResponse } = await updateSession(request);
      return supabaseResponse ?? NextResponse.next();
    }

    // For protected routes, check authentication
    let user: unknown = null;
    let supabaseResponse: ReturnType<typeof NextResponse.next> = NextResponse.next();
    let session: { access_token?: string } | null = null;
    try {
      const result = await updateSession(request);
      user = result.user;
      session = result.session ?? null;
      supabaseResponse = result.supabaseResponse ?? NextResponse.next();
    } catch {
      user = null;
    }

    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    // Admin routes: check is_relynt_admin (use session token from Supabase server client)
    if (pathname.startsWith("/admin")) {
      try {
        const token = session?.access_token ?? (await getAccessToken(request));
        const res = await fetch(`${API_URL}/v1/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (!data.is_relynt_admin) {
            const url = request.nextUrl.clone();
            url.pathname = "/";
            return NextResponse.redirect(url);
          }
        } else {
          const url = request.nextUrl.clone();
          url.pathname = "/";
          return NextResponse.redirect(url);
        }
      } catch {
        const url = request.nextUrl.clone();
        url.pathname = "/";
        return NextResponse.redirect(url);
      }
    }

    return supabaseResponse;
  } catch (_err) {
    try {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    } catch {
      return NextResponse.next();
    }
  }
}

async function getAccessToken(request: NextRequest): Promise<string> {
  // Extract the Supabase access token from cookies
  const allCookies = request.cookies.getAll();
  const sbAccessToken = allCookies.find(
    (c) => c.name.includes("auth-token") && c.name.includes("access")
  );
  if (sbAccessToken) return sbAccessToken.value;

  // Fallback: look for the base64 encoded session cookie
  const sbSession = allCookies.find(
    (c) => c.name.includes("auth-token") || c.name.includes("sb-")
  );
  if (sbSession) {
    try {
      const parsed = JSON.parse(sbSession.value);
      if (parsed.access_token) return parsed.access_token;
    } catch {
      return sbSession.value;
    }
  }
  return "";
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
