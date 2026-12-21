import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

// One account is allowed in: the owner's, matched on the numeric GitHub account id
// (stable, unlike a login name). GITHUB_ALLOWED_USER_IDS holds one or more ids,
// comma separated. An empty list lets nobody in, so a missing variable fails closed
// rather than opening the private pages.
export function allowedGithubIds(): string[] {
  return (process.env.GITHUB_ALLOWED_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isAllowed(githubId: string | null | undefined): boolean {
  const list = allowedGithubIds();
  if (!list.length || !githubId) return false;
  return list.includes(String(githubId));
}

type ProfileWithId = { id?: string | number } | undefined;

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: "jwt" },
  callbacks: {
    signIn({ profile }) {
      return isAllowed(String((profile as ProfileWithId)?.id ?? ""));
    },
    jwt({ token, profile }) {
      const id = (profile as ProfileWithId)?.id;
      if (id !== undefined) (token as { githubId?: string }).githubId = String(id);
      return token;
    },
    session({ session, token }) {
      (session.user as { githubId?: string }).githubId = String(
        (token as { githubId?: string }).githubId ?? "",
      );
      return session;
    },
  },
});
