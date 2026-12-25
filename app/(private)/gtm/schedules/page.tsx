import { requireUser } from "@/lib/require-user";
import { readSchedules } from "@/lib/gtm/schedules";

// Every standing cadence, read from SCHEDULES.md so there is one list rather than two.
export const dynamic = "force-dynamic";

export const metadata = { title: "Schedules", robots: { index: false, follow: false } };

export default async function SchedulesPage() {
    await requireUser();
    const result = readSchedules();

    if (!result.ok) {
        return (
            <div className="max-w-3xl">
                <h1 className="mb-2 text-xl font-medium">Schedules</h1>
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
                <h1 className="text-xl font-medium">Schedules</h1>
                <p className="mt-1 text-sm text-white-200">
                    {result.rows.length} standing, {result.retired.length} retired. Read from SCHEDULES.md, which is the list they actually run from.
                </p>
            </header>
            <ul className="divide-y divide-white-300/20">
                {result.rows.map((row) => (
                    <li key={row.name} className="py-3">
                        <div className="flex flex-wrap items-baseline gap-x-3">
                            <span className="text-sm font-medium">{row.name}</span>
                            <span className="font-mono text-xs text-white-200">{row.time}</span>
                        </div>
                        <p className="mt-1 text-xs text-white-200/80">{row.what}</p>
                        {row.reports && <p className="mt-1 text-[11px] text-white-200/60">Reports: {row.reports}</p>}
                    </li>
                ))}
            </ul>
            {result.retired.length > 0 && (
                <section className="mt-8">
                    <h2 className="text-sm font-medium text-white-200">Retired</h2>
                    <ul className="mt-2 space-y-1">
                        {result.retired.map((row) => (
                            <li key={row.name} className="text-xs text-white-200/60">{row.name} — {row.what}</li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
