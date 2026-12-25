import { NextResponse } from "next/server";
import { driftReport } from "@/lib/gtm/private";
import { tokenOk } from "@/lib/gtm/token";
import { currentUser } from "@/lib/require-user";
import { safeError } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/board/drift
// Replays every projection and reports rows that disagree with their own events.
// Read-only: it reports drift, it never corrects it. Bearer token for the nightly
// check, or the owner's session.
export async function GET(req: Request) {
  if (!tokenOk(req)) {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const report = await driftReport();
    if (!report) return NextResponse.json({ error: "DATABASE_URL is not set" }, { status: 503 });
    return NextResponse.json({ ok: report.problems.length === 0, ...report });
  } catch (e) {
    return NextResponse.json({ error: safeError(e) }, { status: 500 });
  }
}
