import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { signOut } from "@/lib/auth";

// Private side: everything behind the allowlist. The middleware gates these paths
// first, and this layout checks the session again, because middleware does not cover
// server actions or route handlers and should never be the only gate.
export const dynamic = "force-dynamic";

export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-black-100 text-white">
      <header className="sticky top-0 z-20 border-b border-white-300/40 bg-black-100/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/" className="text-white-200 transition-colors hover:text-white">
              Portfolio
            </Link>
            <span className="text-white-200/40">/</span>
            <Link href="/gtm" className="text-white-200 transition-colors hover:text-white">
              Floor
            </Link>
            <span className="text-white-200/40">/</span>
            <Link href="/gtm/board" className="text-white-200 transition-colors hover:text-white">
              Board
            </Link>
            <span className="text-white-200/40">/</span>
            <Link href="/gtm/drafts" className="text-white-200 transition-colors hover:text-white">
              Drafts
            </Link>
            <span className="text-white-200/40">/</span>
            <Link href="/gtm/schedules" className="text-white-200 transition-colors hover:text-white">
              Schedules
            </Link>
            <span className="text-white-200/40">/</span>
            <Link href="/gtm/briefs" className="text-white-200 transition-colors hover:text-white">
              Briefs
            </Link>
          </nav>
          <div className="flex items-center gap-3 text-xs text-white-200">
            <span className="hidden sm:inline">{user.name}</span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button className="rounded-full border border-white-300/40 px-3 py-1 transition-colors hover:border-white-200 hover:text-white">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-6 py-6">{children}</main>
    </div>
  );
}
