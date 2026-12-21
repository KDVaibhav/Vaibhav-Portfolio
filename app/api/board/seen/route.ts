import { NextResponse } from "next/server";
import { markLookedAt } from "@/lib/gtm/private";
import { currentUser } from "@/lib/require-user";
import { safeError } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/board/seen
// Records that the owner has looked at the board, which resets the "since you last
// looked" strip. Session only: this is his action, so it carries his name into the
// meta table. Task writes are the endpoint that needs a token.
export async function POST() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    await markLookedAt(user.actor);
    return NextResponse.json({ ok: true, seen_at: new Date().toISOString() });
  } catch (e) {
    return NextResponse.json({ error: safeError(e) }, { status: 500 });
  }
}
