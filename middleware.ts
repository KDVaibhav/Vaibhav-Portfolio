import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isAgentRoute, isAuthRoute, isPublicRoute } from "@/lib/public-routes";

// Deny by default. The matcher used to name the private paths by hand ("/gtm/:path*"),
// which meant a new private page at any other URL was public until someone remembered
// to add it. Now everything that is not on the public allowlist needs a session, so a
// new page is private until it is added to lib/public-routes.ts, and the allowlist is
// checked against the tree by scripts/check-public-boundary.mjs before every build.
//
// This is still not the only gate: the private layout, every private page and every
// private route handler check the session through requireUser()/currentUser(), because
// middleware does not run for server actions or route handlers.
export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  // Public pages and sign-in have no session to check; the agent routes check a bearer
  // token or the session inside their own handlers, so redirecting them here would break
  // every agent write.
  if (isPublicRoute(pathname) || isAuthRoute(pathname) || isAgentRoute(pathname)) return NextResponse.next();
  if (req.auth?.user) return NextResponse.next();
  const signIn = new URL("/api/auth/signin", req.nextUrl.origin);
  signIn.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(signIn);
});

// Everything except Next's own assets and any path with a file extension. Without the
// exclusion the matcher would send /favicon.ico and every image to the sign-in page.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
