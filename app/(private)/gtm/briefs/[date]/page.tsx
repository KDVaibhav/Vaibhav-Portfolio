import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { readBrief } from "@/lib/gtm/briefs";

// One day's brief, as it was written. Rendered as text rather than parsed markdown: the
// file is the record, and a renderer that quietly drops a line is worse than plain text.
export const dynamic = "force-dynamic";

export const metadata = { title: "Brief", robots: { index: false, follow: false } };

export default async function BriefPage({ params }: { params: { date: string } }) {
    await requireUser();
    const brief = readBrief(params.date);

    if ("error" in brief) {
        return (
            <div className="max-w-3xl">
                <Link href="/gtm/briefs" className="text-xs underline text-white-200">All briefs</Link>
                <div className="mt-3 rounded-lg border border-rose-500/50 bg-rose-500/10 p-4 text-sm text-rose-100">{brief.error}</div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl">
            <Link href="/gtm/briefs" className="text-xs underline text-white-200">All briefs</Link>
            <h1 className="mt-2 text-xl font-medium">{brief.date}</h1>
            <p className="mt-1 text-xs text-white-200/60">{brief.sections.length} sections: {brief.sections.join(" · ")}</p>
            <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-white-300/20 bg-black/30 p-4 text-[12px] leading-5 text-white-100">{brief.text}</pre>
        </div>
    );
}
