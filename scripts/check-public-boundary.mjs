#!/usr/bin/env node
// Fails the build if a public route can reach private data.
//
// Two checks, both fatal.
//
// 1. Data. Public pages live in app/(public) and may only read through lib/gtm/public.ts,
//    which filters visibility = 'public' and touches only the tables that can hold public
//    rows. A public file that names a private table, imports the private data module, or
//    queries a public table directly fails the build.
//
// 2. Routes. The middleware denies by default and lets through only the paths listed in
//    lib/public-routes.ts. This script walks app/(public) and app/(private) and fails when
//    a public page is missing from that list, when the list names a page that no longer
//    exists, or when a private page is listed as public. The walk is over the tree, not
//    over a second hand-written list, so a new page cannot ship without being classified.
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

const PUBLIC_DIR = "app/(public)";
const PRIVATE_DIR = "app/(private)";
const ROUTES_FILE = "lib/public-routes.ts";
const MIDDLEWARE_FILE = "middleware.ts";
const AGENT_DIRS = ["app/api/board"];

function pagesUnder(dir) {
  const out = [];
  const walkPages = (d) => {
    if (!existsSync(d)) return;
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walkPages(full);
      else if (/^page\.(tsx?|jsx?)$/.test(name)) out.push(full);
    }
  };
  walkPages(dir);
  return out;
}

// app/(public)/timeline/page.tsx -> /timeline ; app/(public)/page.tsx -> /
// Route groups in brackets never appear in the URL, so they are dropped.
function routeOf(file, dir) {
  const rel = file.slice(dir.length).replace(/^[\\/]/, "");
  const parts = rel
    .split(/[\\/]/)
    .slice(0, -1)
    .filter((segment) => segment && !/^\(.*\)$/.test(segment));
  return "/" + parts.join("/");
}

function routeHandlersUnder(dir) {
  const out = [];
  const walkRoutes = (d) => {
    if (!existsSync(d)) return;
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walkRoutes(full);
      else if (/^route\.(tsx?|jsx?)$/.test(name)) out.push(full);
    }
  };
  walkRoutes(dir);
  return out;
}

function listedRoutes() {
  const text = readFileSync(ROUTES_FILE, "utf8");
  const block = text.match(/PUBLIC_ROUTES\s*=\s*\[([\s\S]*?)\]/);
  if (!block) return null;
  return [...block[1].matchAll(/"([^"]*)"/g)].map((m) => m[1]);
}

function routeParity() {
  const problems = [];
  const listed = listedRoutes();
  if (!listed) return [`${ROUTES_FILE}: could not read PUBLIC_ROUTES`];

  const publicPages = pagesUnder(PUBLIC_DIR).map((f) => routeOf(f, PUBLIC_DIR));
  const privatePages = pagesUnder(PRIVATE_DIR).map((f) => routeOf(f, PRIVATE_DIR));

  for (const route of publicPages) {
    if (!listed.includes(route)) {
      problems.push(`${PUBLIC_DIR}${route === "/" ? "/page" : `${route}/page`}: public page is not in PUBLIC_ROUTES, so the middleware sends it to sign-in`);
    }
  }
  for (const route of listed) {
    if (!publicPages.includes(route)) {
      problems.push(`${ROUTES_FILE}: PUBLIC_ROUTES lists ${route}, but no page exists under ${PUBLIC_DIR}`);
    }
  }
  for (const route of privatePages) {
    if (listed.includes(route)) {
      problems.push(`${PRIVATE_DIR}: ${route} is a private page, but PUBLIC_ROUTES makes it public`);
    }
  }

  // Every route handler under an agent path must authenticate itself, since the
  // middleware lets those paths through untouched.
  for (const dir of AGENT_DIRS) {
    for (const file of routeHandlersUnder(dir)) {
      const text = readFileSync(file, "utf8");
      if (!/tokenOk\(|currentUser\(|requireUser\(/.test(text)) {
        problems.push(`${file}: is under ${dir}, which the middleware lets through, but checks neither the bearer token nor the session`);
      }
    }
  }

  const middleware = readFileSync(MIDDLEWARE_FILE, "utf8");
  if (!/isPublicRoute/.test(middleware)) {
    problems.push(`${MIDDLEWARE_FILE}: does not consult lib/public-routes.ts, so the allowlist is not enforced`);
  }
  return [...new Set(problems)];
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  const dataProblems = scan(sources());
  const routeProblems = routeParity();
  if (dataProblems.length || routeProblems.length) {
    if (dataProblems.length) {
      console.error("Public boundary broken:");
      for (const p of dataProblems) console.error(`  ${p}`);
    }
    if (routeProblems.length) {
      console.error("Public route allowlist broken:");
      for (const p of routeProblems) console.error(`  ${p}`);
    }
    process.exit(1);
  }
  console.log("public boundary ok: app/(public) reaches only lib/gtm/public.ts");
  console.log("public routes ok: every page under app/(public) is in PUBLIC_ROUTES, and no private page is");
}
