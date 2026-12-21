import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// First gate on the private pages. The route group name never appears in the URL, so
// the matcher lists the private paths themselves. This is not the only gate: the
// private layout, every private page and every private route handler also checks the
// session through requireUser()/currentUser(), because middleware does not run for
// server actions or route handlers.
export default auth((req) => {
  if (req.auth?.user) return NextResponse.next();
  const signIn = new URL("/api/auth/signin", req.nextUrl.origin);
  signIn.searchParams.set("callbackUrl", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(signIn);
});

export const config = { matcher: ["/gtm/:path*"] };
