import { redirect } from "next/navigation";
import { auth, isAllowed } from "./auth";

export type PrivateUser = { name: string; githubId: string; actor: string };

// Who is asking, if anyone allowed. Returns null for no session or a session whose
// account is not on the allowlist, so a revoked account loses access on the next
// request without touching the database.
export async function currentUser(): Promise<PrivateUser | null> {
  const session = await auth();
  const githubId = (session?.user as { githubId?: string } | undefined)?.githubId;
  if (!session?.user || !isAllowed(githubId)) return null;
  const name = session.user.name ?? "vaibhav";
  return { name, githubId: String(githubId), actor: name };
}

// Pages and layouts: no session means sign in.
export async function requireUser(): Promise<PrivateUser> {
  const user = await currentUser();
  if (!user) redirect("/api/auth/signin");
  return user;
}
