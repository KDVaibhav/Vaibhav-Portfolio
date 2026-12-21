#!/usr/bin/env node
// Fails the build if a public route can reach private data.
//
// Public pages live in app/(public) and may only read through lib/gtm/public.ts, which
// filters visibility = 'public' and touches only the tables that can hold public rows.
// This script is the enforcement: it reads those files and fails when one names a
// private table, imports the private data module, or queries a public table directly.
//
// Run: node scripts/check-public-boundary.mjs          (npm runs it as prebuild)
//      node scripts/check-public-boundary.mjs --self-test
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const PRIVATE_TABLES = ["events", "tasks", "runs", "approvals", "people"];
const PUBLIC_TABLES = ["content_items", "metrics"];
const PUBLIC_DIRS = ["app/(public)"];
const PUBLIC_MODULE = "lib/gtm/public.ts";
const PRIVATE_IMPORT = /(?:from|require\()\s*["'`][^"'`]*lib\/gtm\/private["'`]/;

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(tsx?|jsx?|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

// A table name counts when it appears where SQL puts one, or quoted on its own, so
// ordinary prose ("events") in a page is not a finding.
function tableUse(text, table) {
  const patterns = [
    new RegExp(`\\b(from|join|into|update|table)\\s+["'\`]?${table}\\b`, "i"),
    new RegExp(`["'\`]${table}["'\`]`),
  ];
  return patterns.some((re) => re.test(text));
}

export function scan(sources) {
  const problems = [];
  for (const { file, text } of sources) {
    const isPublicModule = file === PUBLIC_MODULE;
    for (const table of PRIVATE_TABLES) {
      if (tableUse(text, table)) problems.push(`${file}: names private table "${table}"`);
    }
    // Only a real import counts; prose in a comment that names the module does not.
    if (PRIVATE_IMPORT.test(text)) problems.push(`${file}: imports the private data module`);
    if (!isPublicModule) {
      for (const table of PUBLIC_TABLES) {
        if (tableUse(text, table)) problems.push(`${file}: queries ${table} directly; go through ${PUBLIC_MODULE}`);
      }
    }
  }
  return [...new Set(problems)];
}

function sources() {
  const files = [...PUBLIC_DIRS.flatMap((d) => walk(d)), PUBLIC_MODULE];
  return files.map((file) => ({ file, text: readFileSync(file, "utf8") }));
}

function selfTest() {
  const violations = scan([
    { file: "app/(public)/leak.tsx", text: 'import { getBoard } from "@/lib/gtm/private";\nconst rows = sql`select * from tasks`;' },
    { file: "app/(public)/direct.tsx", text: 'const r = sql`select * from content_items where visibility = \'public\'`;' },
    { file: "lib/gtm/public.ts", text: 'const r = sql`select * from metrics where visibility = \'public\'`;' },
    { file: "app/(public)/ok.tsx", text: "export default function Page() { return <p>Events I have spoken at</p>; }" },
  ]);
  const want = 3;
  if (violations.length !== want) {
    console.error(`self-test failed: expected ${want} findings, got ${violations.length}`);
    for (const v of violations) console.error(`  ${v}`);
    process.exit(1);
  }
  console.log(`self-test ok: ${violations.length} findings on the sample, none on the clean page`);
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  const problems = scan(sources());
  if (problems.length) {
    console.error("Public boundary broken:");
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log("public boundary ok: app/(public) reaches only lib/gtm/public.ts");
}
