import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { checkDraft } from "@/scripts/lib/gate-check.mjs";
import { DENYLIST_FILE, DRAFT_ROOT } from "./files";

// The paths this page reads live in lib/gtm/files.ts, next to the list next.config.mjs is
// checked against, so a folder cannot be read here without being traced for the function.

export type DraftRow = {
    path: string;
    platform: string;
    status: string;
    created: string;
    topic: string;
    verdict: "blocked" | "ready";
    errors: string[];
    warnings: number;
};

export type DraftsResult =
    | { ok: true; rows: DraftRow[]; newest: string; blocked: number }
    | { ok: false; missing: string; hint: string };

function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) walk(full, out);
        else if (name.endsWith(".md") && name !== "README.md") out.push(full);
    }
    return out;
}

function field(text: string, key: string): string {
    const fm = text.match(/^---\n([\s\S]*?)\n---/);
    if (!fm) return "";
    const line = fm[1].match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
    return line ? line[1].trim().replace(/^["']|["']$/g, "") : "";
}

// A missing folder and an empty folder must never look the same: the first is a broken
// deploy, the second is a quiet day. This returns the first as an error that names what
// is wrong and what to check.
export function readDrafts(): DraftsResult {
    const root = join(process.cwd(), DRAFT_ROOT);
    try {
        if (!statSync(root).isDirectory()) throw new Error("not a directory");
    } catch {
        return {
            ok: false,
            missing: DRAFT_ROOT,
            hint: `The function cannot see ./${DRAFT_ROOT}. It is shipped by outputFileTracingIncludes in next.config.mjs; check that the key for this route lists ./${DRAFT_ROOT}/**/*.md.`,
        };
    }

    const denyPath = join(process.cwd(), DENYLIST_FILE);
    let denyRules: { id: string; severity: string; pattern: string; flags?: string; why: string }[] = [];
    try {
        const deny = JSON.parse(readFileSync(denyPath, "utf8"));
        denyRules = deny.rules.filter((r: { pattern?: string }) => r.pattern);
    } catch {
        return {
            ok: false,
            missing: DENYLIST_FILE,
            hint: `The gate cannot run without ./${DENYLIST_FILE}. It is shipped by outputFileTracingIncludes in next.config.mjs; check that the key for this route lists it.`,
        };
    }

    const files = walk(root);
    let newest = "";
    const rows: DraftRow[] = files.map((file) => {
        const text = readFileSync(file, "utf8");
        const { errors, warnings } = checkDraft(text, denyRules);
        const mtime = statSync(file).mtime.toISOString();
        if (mtime > newest) newest = mtime;
        return {
            path: relative(process.cwd(), file),
            platform: field(text, "platform") || "—",
            status: field(text, "status") || "—",
            created: field(text, "created") || "—",
            topic: field(text, "topic") || "",
            verdict: errors.length ? "blocked" : "ready",
            errors,
            warnings: warnings.length,
        };
    });

    rows.sort((a, b) => (a.created === b.created ? a.path.localeCompare(b.path) : b.created.localeCompare(a.created)));
    return { ok: true, rows, newest, blocked: rows.filter((r) => r.verdict === "blocked").length };
}
