#!/usr/bin/env node
// Push the fleet snapshot into the board, through the board's own write path.
//
// The floor reads the agents table. That table is only useful if something writes to it,
// and this is that something: it takes data/fleet.json and POSTs one agent entity per
// entry to POST /api/board/events, the same endpoint the board and every other agent use.
// No direct database access, no second store, no parallel board.
//
// Usage:
//   node scripts/gtm/agents-sync.mjs                  # dry run: says what it would write
//   node scripts/gtm/agents-sync.mjs --write          # actually writes
//   node scripts/gtm/agents-sync.mjs --write --file data/fleet.json
//
// Needs BOARD_URL and BOARD_TOKEN (the same two the README documents for agents). Both can
// also be passed as --url and --token. The token is read from the environment, never from a
// file in the repo, and is never printed.
//
// Exit codes: 0 all writes accepted (or a dry run), 1 a write was refused, 2 bad input or
// missing configuration. Every agent is attempted even if an earlier one fails, so one bad
// row cannot leave the floor half-updated without you hearing about it.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ZONES = ["research", "content", "build", "ops"];
const STATES = ["working", "waiting", "blocked", "idle", "done"];
const ACTOR = "instinct";

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : true;
}

const write = arg("write", false) === true;
const file = resolve(String(arg("file", "data/fleet.json")));
const url = String(arg("url", process.env.BOARD_URL ?? "")).replace(/\/+$/, "");
const token = String(arg("token", process.env.BOARD_TOKEN ?? ""));

function die(msg) {
  console.error(msg);
  process.exit(2);
}

let snapshot;
try {
  snapshot = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  die(`Cannot read ${file}: ${e.message}`);
}
if (!Array.isArray(snapshot.agents) || snapshot.agents.length === 0) {
  die(`${file} has no agents array, or it is empty.`);
}

// Validate before sending anything: the database checks the same two enums, and a refused
// row from Postgres is a worse error message than one from here.
const problems = [];
const seen = new Set();
for (const a of snapshot.agents) {
  if (!a.id) problems.push("an agent has no id");
  else if (seen.has(a.id)) problems.push(`${a.id}: duplicate id`);
  else seen.add(a.id);
  if (!a.name) problems.push(`${a.id}: no name`);
  if (!ZONES.includes(a.zone)) problems.push(`${a.id}: zone "${a.zone}" is not one of ${ZONES.join(", ")}`);
  if (!STATES.includes(a.state)) problems.push(`${a.id}: state "${a.state}" is not one of ${STATES.join(", ")}`);
}
if (problems.length) die(`Snapshot is invalid:\n  - ${problems.join("\n  - ")}`);

const stamp = snapshot.generated_at ?? "unknown time";
console.log(`${snapshot.agents.length} agents in ${file}, snapshot taken ${stamp}`);
if (snapshot.source) console.log(`source: ${snapshot.source}`);

if (!write) {
  console.log("\nDry run. Nothing sent. Each agent would be written as:");
  for (const a of snapshot.agents.slice(0, 3)) {
    console.log(`  ${a.id} · ${a.name} · ${a.zone} · ${a.state}${a.task ? ` · ${a.task}` : ""}`);
  }
  if (snapshot.agents.length > 3) console.log(`  ... and ${snapshot.agents.length - 3} more`);
  console.log("\nRe-run with --write once BOARD_URL and BOARD_TOKEN are set.");
  process.exit(0);
}

if (!url) die("BOARD_URL is not set (or pass --url https://your-app.vercel.app).");
if (!token) die("BOARD_TOKEN is not set (or pass --token ...). It is in the vault, not in the repo.");

let refused = 0;
for (const a of snapshot.agents) {
  const body = {
    entity: "agent",
    id: a.id,
    actor: ACTOR,
    changes: {
      name: a.name,
      zone: a.zone,
      state: a.state,
      task: a.task ?? null,
      lane: a.lane ?? null,
      since: a.since ?? null,
      last_event: a.last_event ?? null,
    },
  };
  let res;
  try {
    res = await fetch(`${url}/api/board/events`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e) {
    refused++;
    console.log(`  FAIL ${a.id}: ${e.message}`);
    continue;
  }
  if (!res.ok) {
    refused++;
    const text = await res.text().catch(() => "");
    console.log(`  FAIL ${a.id}: HTTP ${res.status} ${text.slice(0, 200)}`);
    continue;
  }
  console.log(`  ok   ${a.id} · ${a.state}${a.task ? ` · ${a.task}` : ""}`);
}

if (refused) {
  console.error(`\n${refused} of ${snapshot.agents.length} writes were refused. The floor keeps the last state it had for those.`);
  process.exit(1);
}
console.log(`\nWrote ${snapshot.agents.length} agents to ${url}. The floor now reads them from the database.`);
