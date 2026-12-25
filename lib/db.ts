import dns from "node:dns";
import { neon } from "@neondatabase/serverless";
import type { NeonQueryFunction } from "@neondatabase/serverless";

// Some networks carry IPv4 but not IPv6. Node prefers the AAAA record by default, and a
// host that only answers on IPv4 then fails with a bare "fetch failed" that says nothing
// about why. This is the single place the client is built, so one call here covers every
// page and route. Guarded because a runtime may not expose it.
try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // Leave the default order alone.
}

// Neon over HTTP, which is what the serverless runtime wants: one fetch per query, no
// TCP pool to exhaust, and no connection to keep warm between invocations. The
// connection string comes from DATABASE_URL only; the Neon integration on Vercel
// injects it, and nothing is read from the repo.
type Query = NeonQueryFunction<false, false>;

let client: Query | null = null;

export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function sql(): Query | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!client) client = neon(url);
  return client;
}

// Never let a connection string reach a page or a log line.
export function safeError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  return msg.replace(/postgres(ql)?:\/\/\S+/gi, "[connection string removed]");
}
