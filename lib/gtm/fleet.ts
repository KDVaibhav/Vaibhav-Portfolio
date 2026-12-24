import { readFileSync } from "node:fs";
import { join } from "node:path";

// The agent map's only store: data/fleet.json, in this repo.
//
// There is deliberately no second source. The map used to have a database path and a file
// path, which is two truths waiting to disagree; the file wins because it needs no hosted
// database and no secret, and it is reviewable in a diff like everything else here.
//
// Refreshing it is an edit to that file: same shape, new generated_at.

export const ZONES = ["research", "content", "build", "ops"] as const;
export const STATES = ["working", "waiting", "blocked", "idle", "done"] as const;

export type Zone = (typeof ZONES)[number];
export type AgentState = (typeof STATES)[number];

export type FleetAgent = {
  id: string;
  name: string;
  zone: Zone;
  state: AgentState;
  task: string | null;
  lane: string | null;
  since: string | null;
  last_event: string | null;
};

export type Fleet = {
  generated_at: string;
  source: string;
  agents: FleetAgent[];
  counts: Record<AgentState, number>;
};

type SnapshotAgent = {
  id?: unknown;
  name?: unknown;
  zone?: unknown;
  state?: unknown;
  task?: unknown;
  lane?: unknown;
  since?: unknown;
  last_event?: unknown;
};

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

// A malformed zone or state is dropped rather than drawn in the wrong room or in a colour
// the legend does not have, and a row without an id or a name cannot be labelled at all.
export function getFleet(): Fleet | null {
  let parsed: { generated_at?: unknown; source?: unknown; agents?: unknown };
  try {
    parsed = JSON.parse(readFileSync(join(process.cwd(), "data", "fleet.json"), "utf8"));
  } catch {
    return null;
  }
  if (!Array.isArray(parsed.agents)) return null;

  const agents: FleetAgent[] = [];
  const seen = new Set<string>();
  for (const raw of parsed.agents as SnapshotAgent[]) {
    const id = str(raw.id);
    const name = str(raw.name);
    const zone = str(raw.zone);
    const state = str(raw.state);
    if (!id || !name || seen.has(id)) continue;
    if (!ZONES.includes(zone as Zone)) continue;
    if (!STATES.includes(state as AgentState)) continue;
    seen.add(id);
    agents.push({
      id,
      name,
      zone: zone as Zone,
      state: state as AgentState,
      task: str(raw.task),
      lane: str(raw.lane),
      since: str(raw.since),
      last_event: str(raw.last_event),
    });
  }
  if (agents.length === 0) return null;

  const counts: Record<AgentState, number> = { working: 0, waiting: 0, blocked: 0, idle: 0, done: 0 };
  for (const a of agents) counts[a.state]++;

  return {
    generated_at: str(parsed.generated_at) ?? "unknown",
    source: str(parsed.source) ?? "",
    agents,
    counts,
  };
}
