import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SCHEDULES_FILE } from "./files";

// The standing schedules, read from the one file that owns them rather than a second
// copy. SCHEDULES.md is the index; each row is a cadence and what it reports.

export type ScheduleRow = { name: string; time: string; what: string; reports: string };

export type SchedulesResult =
    | { ok: true; rows: ScheduleRow[]; retired: ScheduleRow[] }
    | { ok: false; missing: string; hint: string };

export function readSchedules(): SchedulesResult {
    const full = join(process.cwd(), SCHEDULES_FILE);
    if (!existsSync(full)) {
        return {
            ok: false,
            missing: SCHEDULES_FILE,
            hint: `The function cannot see ./${SCHEDULES_FILE}. It is shipped by outputFileTracingIncludes in next.config.mjs; check the entry for this route lists it.`,
        };
    }

    const lines = readFileSync(full, "utf8").split("\n");
    const rows: ScheduleRow[] = [];
    const retired: ScheduleRow[] = [];
    let section: "standing" | "retired" | "other" = "other";

    for (const line of lines) {
        if (/^##\s+Standing/i.test(line)) section = "standing";
        else if (/^##\s+Retired/i.test(line)) section = "retired";
        else if (/^##\s+/.test(line)) section = "other";
        if (!line.startsWith("|")) continue;
        const cells = line.split("|").slice(1, -1).map((c) => c.trim());
        if (cells.length < 3) continue;
        if (/^:?-+:?$/.test(cells[0])) continue;
        if (/^schedule$/i.test(cells[0])) continue;
        const row: ScheduleRow = { name: cells[0], time: cells[1] ?? "", what: cells[2] ?? "", reports: cells[3] ?? "" };
        if (section === "standing") rows.push(row);
        else if (section === "retired") retired.push(row);
    }
    return { ok: true, rows, retired };
}
