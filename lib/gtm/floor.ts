import { sql } from "@/lib/db";
import { DEFAULT_SCOPE } from "./private";

// What the floor draws: the fleet as it stands, the counts, and what was picked up or
// finished in the last hour. Read-only, one query per question.

export type FloorAgent = {
  id: string;
  name: string;
  zone: "research" | "content" | "build" | "ops";
  state: "working" | "waiting" | "blocked" | "idle" | "done";
  task: string | null;
  since: string | null;
  last_event: string | null;
};

export type FloorMove = { at: string; actor: string; what: string };

export type Floor = {
  agents: FloorAgent[];
  counts: Record<FloorAgent["state"], number>;
  moves: FloorMove[];
  // The last few moves of any age, so the panel is never just empty when the hour is quiet.
  recent: FloorMove[];
};

type Row = Record<string, unknown>;

export async function getFloor(scope = DEFAULT_SCOPE): Promise<Floor | null> {
  const q = sql();
  if (!q) return null;
  const [agentRows, moveRows, recentRows] = await Promise.all([
    q`select id, name, zone, state, task, since, last_event from agents
       where scope = ${scope}
       order by case zone when 'research' then 0 when 'content' then 1 when 'build' then 2 else 3 end, name`,
    q`select e.at, e.actor, e.type, e.entity_id, t.title
       from events e left join tasks t on t.scope = e.scope and t.id = e.entity_id
       where e.scope = ${scope} and e.entity_type = 'task' and e.at > now() - interval '1 hour'
       order by e.at desc limit 4`,
    q`select e.at, e.actor, e.type, e.entity_id, t.title
       from events e left join tasks t on t.scope = e.scope and t.id = e.entity_id
       where e.scope = ${scope} and e.entity_type = 'task'
       order by e.at desc limit 3`,
  ]);
  const agents = agentRows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    zone: String(r.zone) as FloorAgent["zone"],
    state: String(r.state) as FloorAgent["state"],
    task: (r.task as string | null) ?? null,
    since: r.since ? new Date(r.since as string).toISOString() : null,
    last_event: (r.last_event as string | null) ?? null,
  }));
  const counts = { working: 0, waiting: 0, blocked: 0, idle: 0, done: 0 } as Record<FloorAgent["state"], number>;
  for (const a of agents) counts[a.state]++;
  const toMove = (r: Row): FloorMove => ({
    at: new Date(r.at as string).toISOString(),
    actor: String(r.actor),
    what: `${String(r.type) === "created" ? "picked up" : String(r.type)} ${String(r.title ?? r.entity_id)}`,
  });
  return { agents, counts, moves: moveRows.map(toMove), recent: recentRows.map(toMove) };
}
