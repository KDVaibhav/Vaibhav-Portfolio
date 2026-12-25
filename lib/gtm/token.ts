import { timingSafeEqual } from "node:crypto";

// The agent write path uses a bearer token, separate from the owner's cookie session.
// The token lives in the vault and in Vercel's environment, never in the repo. No
// token configured means no token access, so a missing variable cannot open the door.
export function tokenOk(req: Request): boolean {
  const want = process.env.BOARD_TOKEN;
  if (!want) return false;
  const got = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!got || got.length !== want.length) return false;
  try {
    return timingSafeEqual(Buffer.from(got), Buffer.from(want));
  } catch {
    return false;
  }
}
