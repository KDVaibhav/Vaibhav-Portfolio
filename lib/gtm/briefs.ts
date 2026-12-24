import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { BRIEFS_DIR } from "./files";

// The daily briefs, newest first. Read at request time, so the list is what has been
// committed rather than what was deployed, and a missing folder says so instead of
// rendering an empty day.

export type BriefRow = { date: string; sections: string[]; bytes: number; path: string };

export type BriefsResult =
    | { ok: true; rows: BriefRow[]; newest: string }
    | { ok: false; missing: string; hint: string };

export function readBriefs(): BriefsResult {
    const dir = join(process.cwd(), BRIEFS_DIR);
    if (!existsSync(dir)) {
        return {
            ok: false,
            missing: BRIEFS_DIR,
            hint: `The function cannot see ./${BRIEFS_DIR}. It is shipped by outputFileTracingIncludes in next.config.mjs; check the entry for this route lists ./${BRIEFS_DIR}/**/*.md.`,
        };
    }

    const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort().reverse();
    let newest = "";
    const rows = files.map((file) => {
        const full = join(dir, file);
        const text = readFileSync(full, "utf8");
        const stat = statSync(full);
        const iso = stat.mtime.toISOString();
        if (iso > newest) newest = iso;
        return {
            date: file.replace(/\.md$/, ""),
            sections: [...text.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim()),
            bytes: stat.size,
            path: `${BRIEFS_DIR}/${file}`,
        };
    });
    return { ok: true, rows, newest };
}

export type Brief = { date: string; text: string; sections: string[] };

export function readBrief(date: string): Brief | { error: string } {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "A brief is named by its date, as 2026-12-24." };
    const full = join(process.cwd(), BRIEFS_DIR, `${date}.md`);
    if (!existsSync(full)) return { error: `No brief for ${date} in ./${BRIEFS_DIR}.` };
    const text = readFileSync(full, "utf8");
    return { date, text, sections: [...text.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim()) };
}
