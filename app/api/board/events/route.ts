import { NextResponse } from "next/server";
import { applyEntity } from "@/lib/gtm/private";
import type { EntityType } from "@/lib/gtm/private";
import { tokenOk } from "@/lib/gtm/token";
import { currentUser } from "@/lib/require-user";
import { safeError } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/board/events
// The only way anything is written. Two callers, one log:
//   - an agent, with Authorization: Bearer <BOARD_TOKEN>, writing actor in the body;
//   - the owner, with a signed-in session, writing actor as his own name.
// Body: { entity?, scope?, id?, changes?, task?, note?, mode?, to_seq?, expected_seq? }
//   entity defaults to "task"; the entity types and their fields are the registration map
//   in db/migrations/0001_events.sql. `task: {id, ...fields}` is the same thing as
//   `id` plus `changes`, kept because the board already writes that way.
//   mode "upsert" (default): create the entity, or apply the fields given.
//   mode "revert" with to_seq: set it back to what it was after event to_seq.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "body must be JSON" }, { status: 400 });
  }

  let actor: string;
  if (tokenOk(req)) {
    actor = String(body.actor ?? "instinct");
  } else {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    actor = user.actor;
  }

  try {
    const out = await applyEntity({
      entity: (typeof body.entity === "string" ? body.entity : "task") as EntityType,
      scope: typeof body.scope === "string" ? body.scope : undefined,
      actor,
      id: typeof body.id === "string" ? body.id : undefined,
      changes: (body.changes as Record<string, unknown> | undefined) ?? undefined,
      task: (body.task ?? undefined) as Record<string, never> | undefined,
      note: (body.note as string | null | undefined) ?? null,
      mode: body.mode === "revert" ? "revert" : "upsert",
      toSeq: body.to_seq === undefined ? undefined : Number(body.to_seq),
      expectedSeq: body.expected_seq === undefined ? null : Number(body.expected_seq),
    });
    return NextResponse.json({ ok: true, ...out });
  } catch (e) {
    const message = safeError(e);
    // 409: the task moved since the page loaded it, so the page reloads and shows the
    // current state instead of overwriting someone else's change. 404: the caller sent a
    // version for a task that does not exist.
    const status = message.includes("stale:") ? 409 : message.includes("not found:") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
