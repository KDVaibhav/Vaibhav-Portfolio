import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { readBriefs } from "@/lib/gtm/briefs";
import { fmtIst } from "@/lib/gtm/format";

// The daily briefs, newest first, each with the sections it carries.
export const dynamic = "force-dynamic";

export const metadata = { title: "Briefs", robots: { index: false, follow: false } };

export default async function BriefsPage() {
    await requireUser();
    const result = readBriefs();

    if (!result.ok) {
        return (
            <div className="max-w-3xl">
                <h1 className="mb-2 text-xl font-medium">Briefs</h1>
                <div className="rounded-lg border border-rose-500/50 bg-rose-500/10 p-4 text-sm">
                    <p className="mb-1 font-medium text-rose-200">This page cannot read its data.</p>
                    <p className="mb-2 text-rose-100/90">Missing: <code className="rounded bg-black/30 px-1">{result.missing}</code></p>
                    <p className="text-rose-100/80">{result.hint}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl">
            <header className="mb-4">
                <h1 className="text-xl font-medium">Briefs</h1>
                <p className="mt-1 text-sm text-white-200">
                    {result.rows.length} briefs. Newest {result.rows[0]?.date ?? "—"}. Files read {result.newest ? fmtIst(result.newest) : "—"}.
                </p>
            </header>
            <ul className="divide-y divide-white-300/20">
                {result.rows.slice(0, 30).map((row) => (
                    <li key={row.date} className="py-3">
                        <div className="flex flex-wrap items-baseline gap-x-3">
                            <Link href={`/gtm/briefs/${row.date}`} className="text-sm font-medium underline">{row.date}</Link>
                            <span className="text-[11px] text-white-200/60">{Math.round(row.bytes / 1024)} KB</span>
                        </div>
                        <p className="mt-1 text-xs text-white-200/70">{row.sections.join(" · ") || "no sections"}</p>
                    </li>
                ))}
            </ul>
            {result.rows.length > 30 && <p className="mt-3 text-xs text-white-200/60">Showing the 30 newest of {result.rows.length}.</p>}
        </div>
    );
}
