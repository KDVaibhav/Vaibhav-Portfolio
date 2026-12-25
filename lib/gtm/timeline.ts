import type { TaskEvent, TaskState } from "./types";

// The events store only what an event set, so the "before" of a change is whatever the
// previous events left behind. This replays in order and gives every event its
// before/after pairs. Pure: no queries, usable on the server and in a test.
export type Change = { field: string; before: string | null; after: string | null };

// Read order for a task's fields, so a create reads title first rather than
// alphabetically (jsonb does not keep the order the fields were written in).
const FIELD_ORDER = ["title", "lane", "status", "owner", "blocked_reason", "visibility"];
export type TimelineRow = TaskEvent & { changes: Change[] };

function asText(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  return typeof v === "string" ? v : JSON.stringify(v);
}

export function buildTimeline(events: TaskEvent[]): { rows: TimelineRow[]; state: TaskState } {
  const state: Record<string, string | null> = {};
  // visibility is on the event itself, not in its payload, so it is tracked from there
  // and shown with a real before/after instead of reading as "empty to public".
  let vis: string | null = null;
  const rows = events.map((ev) => {
    const changes: Change[] = [];
    if (ev.type !== "commented") {
      for (const [field, value] of Object.entries(ev.payload ?? {})) {
        if (field === "visibility") continue;
        const before = state[field] ?? null;
        const after = asText(value);
        if (ev.type === "created" || before !== after) changes.push({ field, before: ev.type === "created" ? null : before, after });
        state[field] = after;
      }
      if (ev.type === "created") {
        vis = ev.visibility;
      } else if (ev.visibility !== vis) {
        changes.push({ field: "visibility", before: vis, after: ev.visibility });
        vis = ev.visibility;
      }
    }
    changes.sort((a, b) => {
      const ia = FIELD_ORDER.indexOf(a.field);
      const ib = FIELD_ORDER.indexOf(b.field);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return { ...ev, changes };
  });
  if (vis) state.visibility = vis;
  return { rows, state: state as TaskState };
}

// One line for the "since you last looked" strip: no before values, just what moved.
export function describeEvent(ev: TaskEvent): string {
  if (ev.type === "commented") return ev.note ?? "left a note";
  const keys = Object.keys(ev.payload ?? {});
  if (ev.type === "created") return "created the task";
  if (!keys.length) return "changed";
  const verb = ev.type === "reverted" ? "reverted" : "changed";
  return `${verb} ${keys.map((k) => `${k} to ${asText(ev.payload[k]) ?? "empty"}`).join(", ")}`;
}
