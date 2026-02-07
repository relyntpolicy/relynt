import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_PATHS = ["/", "/login", "/signup", "/request-access", "/blog"];
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip public paths
  if (isPublicPath(pathname)) {
    const { supabaseResponse } = await updateSession(request);
    return supabaseResponse;
  }

  // For protected routes, check authentication
  const { user, supabaseResponse } = await updateSession(request);

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Admin routes: check is_relynt_admin
  if (pathname.startsWith("/admin")) {
    try {
      const res = await fetch(`${API_URL}/v1/auth/me`, {
        headers: {
          Authorization: `Bearer ${(await getAccessToken(request))}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (!data.is_relynt_admin) {
          const url = request.nextUrl.clone();
          url.pathname = "/app";
          return NextResponse.redirect(url);
        }
      } else {
        // If we can't verify admin status, redirect to app
        const url = request.nextUrl.clone();
        url.pathname = "/app";
        return NextResponse.redirect(url);
      }
    } catch {
      // On error, redirect to app dashboard
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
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
