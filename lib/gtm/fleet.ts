import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Floor, FloorAgent } from "./floor";

// The snapshot the floor falls back to when the board database has nothing to show yet.
//
// Why this exists: the agents table is the live source, but it is only populated once the
// owner has finished the database setup and something has written to it. Until then the
// page would say "nothing to show" while the fleet is plainly working, so the same page
// renders this file instead and says so. scripts/gtm/agents-sync.mjs pushes the same file
// into the database through the board's own endpoint, after which the database wins and
// this file stops being read.

const ZONES: FloorAgent["zone"][] = ["research", "content", "build", "ops"];
const STATES: FloorAgent["state"][] = ["working", "waiting", "blocked", "idle", "done"];

type SnapshotAgent = {
  id: string;
  name: string;
  zone: string;
  state: string;
  task?: string | null;
  lane?: string | null;
  since?: string | null;
  last_event?: string | null;
};

type Snapshot = {
  generated_at: string;
  source: string;
  agents: SnapshotAgent[];
};

function readSnapshot(): Snapshot | null {
  try {
    const path = join(process.cwd(), "data", "fleet.json");
    const parsed = JSON.parse(readFileSync(path, "utf8")) as Snapshot;
    if (!Array.isArray(parsed.agents)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export type FleetSnapshot = Floor & { generated_at: string; source: string };

// The same shape the database path returns, so the page does not branch on anything but
// where the numbers came from. A malformed zone or state is dropped rather than drawn in
// the wrong room or with a colour the page has no legend for.
export function getFleetSnapshot(): FleetSnapshot | null {
  const snap = readSnapshot();
  if (!snap) return null;
  const agents: FloorAgent[] = [];
  for (const a of snap.agents) {
    if (!ZONES.includes(a.zone as FloorAgent["zone"])) continue;
    if (!STATES.includes(a.state as FloorAgent["state"])) continue;
    agents.push({
      id: String(a.id),
      name: String(a.name),
      zone: a.zone as FloorAgent["zone"],
      state: a.state as FloorAgent["state"],
      task: a.task ?? null,
      since: a.since ?? null,
      last_event: a.last_event ?? null,
    });
  }
  if (agents.length === 0) return null;
  const counts: Floor["counts"] = { working: 0, waiting: 0, blocked: 0, idle: 0, done: 0 };
  for (const a of agents) counts[a.state]++;
  return {
    agents,
    counts,
    moves: [],
    recent: [],
    generated_at: snap.generated_at,
    source: snap.source,
  };
}
