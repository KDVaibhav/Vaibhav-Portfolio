// The public route allowlist: every path a visitor can reach without a session.
//
// Two things read it. `middleware.ts` denies by default and lets through only what is
// listed here, plus the sign-in routes. `scripts/check-public-boundary.mjs` fails the
// build when a page under app/(public) is missing from the list, when the list names a
// page that no longer exists, or when a private page is listed as public.
//
// The list is the point. A route group decides which layout a page gets, not who may
// see it: a page added to app/(public) is not public until it is listed here, and a
// page that moves out of it stays public until it is removed. That is the arrangement
// the product repo uses, and it is the one that fails safe. The older matcher in the
// middleware named the private paths by hand instead, so a new private page under any
// other URL would have been public until someone remembered to add it.

export const PUBLIC_ROUTES = ["/", "/timeline"] as const;

// Sign-in has to work before there is a session to check.
export const AUTH_ROUTES = ["/api/auth"] as const;

// Routes that authenticate themselves and must not be pre-empted by the session
// redirect. The board's write endpoint takes either the owner's session or an agent's
// bearer token (lib/gtm/token.ts), so a session check here would break every agent
// write. Each handler does its own check, and scripts/check-public-boundary.mjs fails
// the build if a route under these paths stops checking either one.
export const AGENT_ROUTES = ["/api/board"] as const;

function matches(pathname: string, base: string): boolean {
    return pathname === base || (base !== "/" && pathname.startsWith(`${base}/`));
}

export function isPublicRoute(pathname: string): boolean {
    return PUBLIC_ROUTES.some((route) => matches(pathname, route));
}

export function isAuthRoute(pathname: string): boolean {
    return AUTH_ROUTES.some((route) => matches(pathname, route));
}

export function isAgentRoute(pathname: string): boolean {
    return AGENT_ROUTES.some((route) => matches(pathname, route));
}

// Everything else needs a session.
export function isPrivateRoute(pathname: string): boolean {
    return !isPublicRoute(pathname) && !isAuthRoute(pathname) && !isAgentRoute(pathname);
}
