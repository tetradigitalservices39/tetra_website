import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, isValidToken } from "@/lib/admin-auth";

/**
 * Admin run on the owner's own Mac (scripts/admin-local.sh) skips the password,
 * but only when ADMIN_LOCAL_NO_PASSWORD=1 is set and the site is opened through
 * a home-network address (localhost, 192.168.x.x, 10.x.x.x, 172.16-31.x.x, *.local).
 * Never set this flag on Vercel.
 */
function isLocalNoPassword(req: NextRequest) {
  if (process.env.ADMIN_LOCAL_NO_PASSWORD !== "1") return false;
  const host = (req.headers.get("host") ?? "").replace(/:\d+$/, "").toLowerCase();
  return (
    host === "localhost" ||
    host.endsWith(".local") ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  );
}

// Protect everything under /admin except the login page itself.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin/login")) {
    // Nothing to log in to on the local Mac server: go straight to the panel.
    if (isLocalNoPassword(req)) return NextResponse.redirect(new URL("/admin", req.url));
    return NextResponse.next();
  }

  if (isLocalNoPassword(req)) {
    return NextResponse.next();
  }

  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (await isValidToken(token)) {
    return NextResponse.next();
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  loginUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*"],
};
