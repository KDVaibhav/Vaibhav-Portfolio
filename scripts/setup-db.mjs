#!/usr/bin/env node
/**
 * One command from an empty database to a working private side.
 *
 *   pnpm setup:db
 *
 * Reads DATABASE_URL, refuses anything that is not a Neon endpoint, and applies
 * db/migrations/0001_events.sql.
 *
 * It seeds nothing. The agent map is not in this database: it is data/fleet.json in the
 * repo, and /gtm draws that file. What this database holds is the board - tasks, runs,
 * content items, approvals, people, metrics and their events.
 * Safe to run twice: the migration is idempotent.
 *
 * Nothing here prints the connection string. Only the host is ever named.
 *
 * It reads .env.local itself, because a bare node script does not get what Next.js loads.
 * Precedence is Next.js's: a real environment variable beats .env.local, which beats .env.
 */
import dns from "node:dns";
import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATION = "db/migrations/0001_events.sql";

/* ------------------------------------------------------------------ env files */

// A small .env parser: KEY=value, quoted values, an `export ` prefix, blank lines and
// comments. No dependency, and nothing is echoed.
function parseEnvFile(text) {
  const values = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    let value = match[2].trim();
    const quoted =
      (value.startsWith('"') && value.endsWith('"') && value.length > 1) ||
      (value.startsWith("'") && value.endsWith("'") && value.length > 1);
    if (quoted) {
      const quote = value[0];
      value = value.slice(1, -1);
      if (quote === '"') {
        value = value
          .replace(/\\n/g, "\n")
          .replace(/\\r/g, "\r")
          .replace(/\\t/g, "\t")
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, "\\");
      }
    } else {
      const comment = value.search(/\s#/);
      if (comment !== -1) value = value.slice(0, comment).trim();
    }
    values[match[1]] = value;
  }
  return values;
}

// .env first, then .env.local on top of it. A variable already in the real environment
// wins over both, which is the order Next.js uses.
function loadEnvFiles() {
  const shellKeys = new Set(Object.keys(process.env));
  let source = shellKeys.has("DATABASE_URL") && process.env.DATABASE_URL ? "the environment" : null;

  // Files are read in order and each one overrides the previous, unless the key was
  // already in the real environment.
  for (const name of [".env", ".env.local"]) {
    const file = path.join(ROOT, name);
    if (!existsSync(file)) continue;
    const parsed = parseEnvFile(readFileSync(file, "utf8"));
    for (const [key, value] of Object.entries(parsed)) {
      if (shellKeys.has(key)) continue;
      process.env[key] = value;
      if (key === "DATABASE_URL") source = name;
    }
  }

  return source;
}

const envSource = loadEnvFiles();
const SCOPE = "personal";

function stop(message) {
  process.stderr.write(`\n${message}\n\n`);
  process.exit(1);
}

// Never let a connection string reach a terminal or a log file.
function scrub(value) {
  return String(value?.message ?? value).replace(/postgres(ql)?:\/\/\S+/gi, "[connection string removed]");
}

// One line per step, so a failure points at the step that failed.
function step(label, detail) {
  process.stdout.write(`${label.padEnd(12)} ${detail}\n`);
}

// A fetch failure is a TypeError whose real reason is one or two levels down. Pull the
// interesting fields out of the cause chain so the message names the actual problem.
function fetchCauses(error) {
  const seen = new Set();
  const structured = [];
  const messages = [];

  const walk = (value, depth) => {
    if (!value || depth > 4 || seen.has(value)) return;
    seen.add(value);

    if (Array.isArray(value.errors) && value.errors.length) {
      for (const inner of value.errors) walk(inner, depth + 1);
      return;
    }

    const bits = [];
    const add = (label, field) => {
      if (field !== undefined && field !== null && field !== "") bits.push(`${label} ${field}`);
    };
    add("code", value.code);
    add("errno", value.errno);
    add("syscall", value.syscall);
    add("host", value.hostname);
    add("address", value.address);
    add("port", value.port);
    if (bits.length) structured.push(scrub(bits.join(", ")));
    else if (value.message) messages.push(scrub(value.message));

    // The driver wraps a fetch failure in its own Error and keeps the original on
    // sourceError; fetch itself keeps the system error on cause.
    walk(value.cause, depth + 1);
    walk(value.sourceError, depth + 1);
  };

  walk(error, 0);
  const lines = structured.length ? structured : messages;
  return [...new Set(lines)];
}

// The distinction he was never told: a broken network is not a wrong connection string.
function networkVerdict(causes) {
  const text = causes.join(" ");
  if (/ENOTFOUND|EAI_AGAIN|EAI_NODATA/.test(text)) {
    return "This is a DNS failure: the host did not resolve from this machine. Not a wrong URL.";
  }
  if (/ETIMEDOUT|ETIMEOUT|ECONNRESET|UND_ERR_CONNECT_TIMEOUT/.test(text)) {
    return "This is a network failure: the connection timed out. Not a wrong URL.";
  }
  if (/ENETUNREACH|EHOSTUNREACH|ECONNREFUSED|UND_ERR_SOCKET/.test(text)) {
    return "This is a network failure: the address was unreachable from this machine. Not a wrong URL.";
  }
  if (/CERT|TLS|SSL|SELF_SIGNED/.test(text)) {
    return "This is a TLS failure: the certificate was not accepted. Check the sslmode in the URL.";
  }
  return "";
}

if (envSource) step("Env", `DATABASE_URL from ${envSource}`);

/* ------------------------------------------------------------------ the connection */

const raw = process.env.DATABASE_URL;
if (!raw || !raw.trim()) {
  stop(
    "DATABASE_URL is not set.\n" +
      "Create a project at https://neon.tech, copy its connection string, and put it in\n" +
      ".env.local as DATABASE_URL=postgresql://...@ep-....neon.tech/neondb?sslmode=require",
  );
}

let url;
try {
  url = new URL(raw.trim());
} catch {
  stop(`DATABASE_URL is not a valid URL. It should start with postgresql:// and point at a Neon host.`);
}

if (!/^postgres(ql)?:$/.test(url.protocol)) {
  stop(
    `DATABASE_URL has scheme "${url.protocol.replace(":", "")}", which is not postgres.\n` +
      "It should start with postgresql:// and point at a Neon host.",
  );
}

const host = url.hostname;
const looksNeon = host.endsWith(".neon.tech") || host.endsWith(".neon.build");
if (!looksNeon) {
  stop(
    `DATABASE_URL points at "${host}", which is not a Neon endpoint.\n` +
      "The app talks to Neon over HTTP (@neondatabase/serverless), so a local or self-hosted\n" +
      "Postgres will not work, however correct it looks in psql. Create a project at\n" +
      "https://neon.tech and use the connection string it gives you.",
  );
}

// -- network ---------------------------------------------------------------------------
// Some networks carry IPv4 but not IPv6. Node prefers the AAAA record by default, and the
// failure surfaces as a bare "fetch failed" that says nothing about the real cause.
let ipv4First = false;
try {
  dns.setDefaultResultOrder("ipv4first");
  ipv4First = true;
} catch {
  ipv4First = false;
}
step("DNS", ipv4First ? "IPv4 addresses first" : "default order (this Node has no setDefaultResultOrder)");

// -- driver ----------------------------------------------------------------------------
// The client builds its request URL from the endpoint name, so on a failure it is worth
// naming the host it actually called. This wraps fetch to remember it; it does not change
// the request.
let lastFetchUrl = null;
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  lastFetchUrl = typeof input === "string" ? input : input?.url ?? null;
  return realFetch(input, init);
};
// One statement per call: the Neon HTTP driver takes a single query, so the migration is
// split before it is sent.
const sql = neon(raw.trim());
// Always the placeholder form: the driver only accepts a bare string as a tagged template.
const query = (text, params = []) => sql.query(text, params);

step("Endpoint", host);

try {
  await query("select 1 as reachable");
} catch (e) {
  const causes = fetchCauses(e);
  const verdict = networkVerdict(causes);
  stop(
    `Could not reach ${host}.\n` +
      (lastFetchUrl ? `cause        request ${scrub(lastFetchUrl)}\n` : "") +
      causes.map((c) => `cause        ${c}`).join("\n") +
      (causes.length ? "\n" : "") +
      (verdict ? `${verdict}\n` : "") +
      "Check the connection string is complete and the project is awake.",
  );
}
step("Reachable", "yes");

/* ------------------------------------------------------------------ the migration */

/**
 * Split a .sql file into statements without being fooled by the things that contain
 * semicolons: dollar-quoted function bodies, single-quoted strings, and comments.
 */
export function splitStatements(text) {
  const out = [];
  let buf = "";
  let i = 0;
  let dollar = null;

  while (i < text.length) {
    if (dollar) {
      if (text.startsWith(dollar, i)) {
        buf += dollar;
        i += dollar.length;
        dollar = null;
      } else {
        buf += text[i];
        i += 1;
      }
      continue;
    }

    const ch = text[i];
    const next = text[i + 1];

    if (ch === "-" && next === "-") {
      const end = text.indexOf("\n", i);
      const stopAt = end === -1 ? text.length : end;
      buf += text.slice(i, stopAt);
      i = stopAt;
      continue;
    }

    if (ch === "/" && next === "*") {
      const end = text.indexOf("*/", i + 2);
      const stopAt = end === -1 ? text.length : end + 2;
      buf += text.slice(i, stopAt);
      i = stopAt;
      continue;
    }

    if (ch === "'") {
      let j = i + 1;
      buf += ch;
      while (j < text.length) {
        if (text[j] === "'" && text[j + 1] === "'") {
          buf += "''";
          j += 2;
          continue;
        }
        buf += text[j];
        const done = text[j] === "'";
        j += 1;
        if (done) break;
      }
      i = j;
      continue;
    }

    if (ch === '"') {
      let j = i + 1;
      buf += ch;
      while (j < text.length) {
        buf += text[j];
        const done = text[j] === '"';
        j += 1;
        if (done) break;
      }
      i = j;
      continue;
    }

    if (ch === "$") {
      const tag = /^\$[A-Za-z_]*\$/.exec(text.slice(i));
      if (tag) {
        dollar = tag[0];
        buf += dollar;
        i += dollar.length;
        continue;
      }
    }

    if (ch === ";") {
      out.push(buf);
      buf = "";
      i += 1;
      continue;
    }

    buf += ch;
    i += 1;
  }

  if (buf.trim()) out.push(buf);

  return out
    .map((s) => s.trim())
    .filter((s) => s.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "").trim().length > 0);
}

const migrationSql = await readFile(path.join(ROOT, MIGRATION), "utf8");
const statements = splitStatements(migrationSql);
if (statements.length === 0) stop(`${MIGRATION} produced no statements. Something is wrong with the file.`);

let applied = 0;
for (const statement of statements) {
  try {
    await query(statement);
    applied += 1;
  } catch (e) {
    stop(
      `${MIGRATION} failed on statement ${applied + 1} of ${statements.length}.\n${scrub(e)}\n` +
        `The statement starts: ${statement.slice(0, 120).replace(/\s+/g, " ")}`,
    );
  }
}
step("Migration", `${MIGRATION} - ${applied} statements`);

/* ------------------------------------------------------------------ what is there now */

const [counts] = await query(
  `select
     (select count(*) from tasks where scope = $1)::int as tasks,
     (select count(*) from events where scope = $1)::int as events`,
  [SCOPE],
);

step("Rows", `tasks ${counts.tasks} - events ${counts.events}`);
step("Done", "Sign in, then open /gtm/board. /gtm draws data/fleet.json, not this database.");
