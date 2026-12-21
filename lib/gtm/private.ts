import { sql } from "@/lib/db";
import type { BoardData, DriftRow, Task, TaskEvent, TaskPage, TaskState } from "./types";

// Private reads and the only write path. Everything here is behind the session check;
// public pages must not import this module (scripts/check-public-boundary.mjs).

export const DEFAULT_SCOPE = "personal";
const PROJECTIONS = ["tasks", "content_items", "runs", "approvals", "people", "metrics"] as const;

type Row = Record<string, unknown>;

function iso(v: unknown): string {
  if (v instanceof Date) return v.toISOString();
  return new Date(String(v)).toISOString();
}

function rowTask(r: Row): Task {
  return {
    scope: String(r.scope),
    id: String(r.id),
    title: String(r.title),
    lane: String(r.lane),
    status: String(r.status) as Task["status"],
    owner: String(r.owner) as Task["owner"],
    blocked_reason: (r.blocked_reason as string | null) ?? null,
    created_by: String(r.created_by),
    created_at: iso(r.created_at),
    updated_at: iso(r.updated_at),
    seq: Number(r.seq),
    visibility: String(r.visibility) as Task["visibility"],
  };
}

function rowEvent(r: Row): TaskEvent {
  return {
    scope: String(r.scope),
    entity_id: String(r.entity_id),
    seq: Number(r.seq),
    at: iso(r.at),
    actor: String(r.actor),
    type: String(r.type) as TaskEvent["type"],
    payload: (r.payload as Record<string, unknown>) ?? {},
    note: (r.note as string | null) ?? null,
    visibility: String(r.visibility) as TaskEvent["visibility"],
  };
}

export async function getBoard(scope = DEFAULT_SCOPE): Promise<BoardData | null> {
  const q = sql();
  if (!q) return null;

  const [taskRows, metaRows, countRows] = await Promise.all([
    q`select scope, id, title, lane, status, owner, blocked_reason, created_by, created_at, updated_at, seq, visibility
      from tasks where scope = ${scope} order by updated_at desc`,
    q`select key, value from meta where key in ('last_looked_at', 'last_looked_by')`,
    q`select count(*)::int as n from events where scope = ${scope} and entity_type = 'task'`,
  ]);

  const meta = new Map(metaRows.map((r) => [String(r.key), r.value as unknown]));
  const lastLookedAt = (meta.get("last_looked_at") as string | null) ?? null;
  const lastLookedBy = (meta.get("last_looked_by") as string | null) ?? null;

  const sinceRows = lastLookedAt
    ? await q`select e.*, t.title from events e
              join tasks t on t.scope = e.scope and t.id = e.entity_id
              where e.scope = ${scope} and e.entity_type = 'task' and e.at > ${lastLookedAt}::timestamptz
              order by e.at desc, e.id desc limit 60`
    : await q`select e.*, t.title from events e
              join tasks t on t.scope = e.scope and t.id = e.entity_id
              where e.scope = ${scope} and e.entity_type = 'task'
              order by e.at desc, e.id desc limit 12`;

  return {
    scope,
    tasks: taskRows.map(rowTask),
    since: sinceRows.map((r) => ({ ...rowEvent(r), title: String(r.title) })),
    lastLookedAt,
    lastLookedBy,
    eventCount: Number(countRows[0]?.n ?? 0),
  };
}

export async function getTask(scope: string, id: string): Promise<TaskPage | null> {
  const q = sql();
  if (!q) return null;
  const [taskRows, eventRows] = await Promise.all([
    q`select scope, id, title, lane, status, owner, blocked_reason, created_by, created_at, updated_at, seq, visibility
      from tasks where scope = ${scope} and id = ${id}`,
    q`select * from events where scope = ${scope} and entity_type = 'task' and entity_id = ${id} order by seq`,
  ]);
  if (!taskRows.length) return null;
  const events = eventRows.map(rowEvent);
  return { task: rowTask(taskRows[0]), events, current: await stateAt("task", scope, id) };
}

// The task as it stood after event `seq`, replayed in the database. A past version is a
// replay, never a stored copy.
export async function stateAt(entity: EntityType, scope: string, id: string, seq?: number): Promise<TaskState> {
  const q = sql();
  if (!q) return {};
  const rows = seq === undefined
    ? await q`select entity_state(${entity}, ${scope}, ${id}) as state`
    : await q`select entity_state(${entity}, ${scope}, ${id}, ${seq}) as state`;
  return ((rows[0]?.state as TaskState | undefined) ?? {}) as TaskState;
}

export async function markLookedAt(actor: string): Promise<void> {
  const q = sql();
  if (!q) return;
  const at = new Date().toISOString();
  await q`insert into meta (key, value, updated_at) values
            ('last_looked_at', to_jsonb(${at}::text), now()),
            ('last_looked_by', to_jsonb(${actor}::text), now())
          on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

// The entity types the database registers (entity_types in the migration). Adding one is
// a projection table, one row in that map, and a page; the write path below needs nothing.
export const ENTITY_TYPES = ["task", "run", "content_item", "approval", "person", "metric"] as const;
export type EntityType = (typeof ENTITY_TYPES)[number];

export type TaskInput = {
  id?: string;
  title?: string;
  lane?: string;
  status?: string;
  owner?: string;
  blocked_reason?: string | null;
  visibility?: string;
};

export type ApplyInput = {
  entity?: EntityType;
  scope?: string;
  actor: string;
  // generic form
  id?: string;
  changes?: Record<string, unknown>;
  // the board's form, kept so existing callers do not change
  task?: TaskInput;
  note?: string | null;
  mode?: "upsert" | "revert";
  toSeq?: number;
  // The version the caller was looking at. When given, an entity that has moved since is
  // refused instead of silently overwritten, and a missing one is reported as missing.
  expectedSeq?: number | null;
};

// The write path for every entity type. One call to a database function, which appends the
// event rows and updates the projection inside its own transaction, so history and state
// cannot diverge. Used by the authenticated endpoint, never by a page render.
export async function applyEntity(input: ApplyInput): Promise<{ seq: number; changed: string[] }> {
  const q = sql();
  if (!q) throw new Error("DATABASE_URL is not set, so nothing can be written");
  const entity = input.entity ?? "task";
  if (!(ENTITY_TYPES as readonly string[]).includes(entity)) throw new Error(`unknown entity type: ${entity}`);
  const scope = input.scope ?? DEFAULT_SCOPE;
  const actor = (input.actor ?? "").trim();
  if (!actor) throw new Error("actor is required");
  const id = (input.id ?? input.task?.id ?? "").trim();
  if (!id) throw new Error("id is required");
  const note = input.note ? String(input.note).slice(0, 2000) : null;
  const expected = input.expectedSeq === undefined || input.expectedSeq === null ? null : Number(input.expectedSeq);

  if (input.mode === "revert") {
    const toSeq = Number(input.toSeq);
    if (!Number.isInteger(toSeq) || toSeq < 1) throw new Error("to_seq must be a positive integer for a revert");
    const rows = await q`select seq, changed from entity_revert(${entity}, ${scope}, ${id}, ${actor}, ${toSeq}, ${note})`;
    return { seq: Number(rows[0]?.seq ?? 0), changed: (rows[0]?.changed as string[] | null) ?? [] };
  }

  const source = (input.changes ?? input.task ?? {}) as Record<string, unknown>;
  const changes: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    if (key === "id" || value === undefined) continue;
    changes[key] = value === "" ? null : value;
  }
  // A note on its own is a valid write: it becomes a commented event.
  if (!Object.keys(changes).length && !note) throw new Error("nothing to write: no changes given");

  const rows = await q`select seq, changed from entity_apply(${entity}, ${scope}, ${id}, ${actor}, ${JSON.stringify(changes)}::jsonb, 'updated', ${note}, null::bigint, ${expected}::integer)`;
  return { seq: Number(rows[0]?.seq ?? 0), changed: (rows[0]?.changed as string[] | null) ?? [] };
}

// The board's name for the same thing.
export function applyTask(input: ApplyInput) {
  return applyEntity({ ...input, entity: "task" });
}

// Replays every projection row and reports the ones that disagree with their own
// events. Reports; never corrects.
export async function driftReport(): Promise<{ checked: string[]; problems: DriftRow[] } | null> {
  const q = sql();
  if (!q) return null;
  const problems: DriftRow[] = [];
  for (const table of PROJECTIONS) {
    const rows = await q`select * from projection_drift(${table})`;
    for (const r of rows) {
      problems.push({
        entity_scope: String(r.entity_scope),
        entity_id: String(r.entity_id),
        problem: String(r.problem),
      });
    }
  }
  return { checked: [...PROJECTIONS], problems };
}
