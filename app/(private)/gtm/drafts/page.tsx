import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { readDrafts } from "@/lib/gtm/drafts";
import { fmtIst } from "@/lib/gtm/format";

// Drafts and the gate, on one page: what is staged, and which of them the gate would
// stop. Read at request time, not at build time, because the point of the page is what
// is waiting on him right now rather than what was merged at the last deploy.
export const dynamic = "force-dynamic";

export const metadata = { title: "Drafts", robots: { index: false, follow: false } };

function Chip({ children, tone }: { children: React.ReactNode; tone: string }) {
    return <span className={`rounded-full border px-2 py-0.5 text-[11px] leading-4 ${tone}`}>{children}</span>;
}

export default async function DraftsPage() {
    await requireUser();
    const result = readDrafts();

    if (!result.ok) {
        return (
            <div className="max-w-3xl">
                <h1 className="mb-2 text-xl font-medium">Drafts</h1>
                <div className="rounded-lg border border-rose-500/50 bg-rose-500/10 p-4 text-sm">
                    <p className="mb-1 font-medium text-rose-200">This page cannot read its data.</p>
                    <p className="mb-2 text-rose-100/90">
                        Missing: <code className="rounded bg-black/30 px-1">{result.missing}</code>
                    </p>
                    <p className="text-rose-100/80">{result.hint}</p>
                    <p className="mt-2 text-rose-100/60">
                        This is shown instead of an empty list on purpose: a broken deploy and a quiet day must never look the same.
                    </p>
                </div>
            </div>
        );
    }

    const pending = result.rows.filter((r) => r.status === "pending");

    return (
        <div className="max-w-5xl">
            <header className="mb-4">
                <h1 className="text-xl font-medium">Drafts</h1>
                <p className="mt-1 text-sm text-white-200">
                    {result.rows.length} drafts, {pending.length} pending. {result.blocked === 0
                        ? "Nothing is blocked by the gate."
                        : `${result.blocked} blocked by the gate.`}
                </p>
                <p className="mt-1 text-xs text-white-200/60">
                    Files read {result.newest ? fmtIst(result.newest) : "—"} · the gate is scripts/verify.mjs, the same function this page calls
                </p>
            </header>

            <ul className="divide-y divide-white-300/20">
                {result.rows.map((row) => (
                    <li key={row.path} className="py-3">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <Chip tone={row.verdict === "blocked" ? "border-rose-500/60 text-rose-300" : "border-emerald-500/50 text-emerald-300"}>
                                {row.verdict === "blocked" ? "blocked" : "clear"}
                            </Chip>
                            <span className="text-sm font-medium">{row.topic || row.path.split("/").pop()}</span>
                            <span className="text-xs text-white-200">{row.platform} · {row.status} · {row.created}</span>
                            {row.warnings > 0 && <span className="text-xs text-amber-300/80">{row.warnings} warning{row.warnings > 1 ? "s" : ""}</span>}
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-white-200/60">{row.path}</p>
                        {row.verdict === "blocked" && (
                            <ul className="mt-2 space-y-0.5 rounded border border-rose-500/30 bg-rose-500/5 p-2">
                                {row.errors.slice(0, 6).map((e) => <li key={e} className="text-xs text-rose-200">{e}</li>)}
                                {row.errors.length > 6 && <li className="text-xs text-rose-200/70">… {row.errors.length - 6} more</li>}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>

            <p className="mt-6 text-xs text-white-200/60">
                He approves and posts. Nothing here publishes anything. <Link href="/gtm" className="underline">The floor</Link> · <Link href="/gtm/board" className="underline">Board</Link>
            </p>
        </div>
    );
}
