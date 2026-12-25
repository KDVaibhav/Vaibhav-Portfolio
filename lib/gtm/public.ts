import { sql } from "@/lib/db";

// Public reads only. Everything here filters visibility = 'public' and touches only
// the two tables that are ever allowed to hold public rows. Public pages import this
// module and nothing else from lib/gtm; scripts/check-public-boundary.mjs enforces it.

export type PublicItem = {
  id: string;
  kind: string;
  title: string;
  body: string | null;
  url: string | null;
  updated_at: string;
};

export async function getPublicContent(kind = "writing", limit = 6): Promise<PublicItem[]> {
  const q = sql();
  if (!q) return [];
  const rows = await q`
    select id, kind, title, body, url, updated_at
    from content_items
    where visibility = 'public' and kind = ${kind}
    order by updated_at desc
    limit ${limit}
  `;
  return rows.map((r) => ({
    id: String(r.id),
    kind: String(r.kind),
    title: String(r.title),
    body: (r.body as string | null) ?? null,
    url: (r.url as string | null) ?? null,
    updated_at: new Date(r.updated_at as string).toISOString(),
  }));
}

export type PublicMetric = { metric: string; value: number; as_of: string };

export async function getPublicMetrics(limit = 12): Promise<PublicMetric[]> {
  const q = sql();
  if (!q) return [];
  const rows = await q`
    select metric, value, as_of
    from metrics
    where visibility = 'public'
    order by as_of desc
    limit ${limit}
  `;
  return rows.map((r) => ({
    metric: String(r.metric),
    value: Number(r.value),
    as_of: String(r.as_of),
  }));
}
