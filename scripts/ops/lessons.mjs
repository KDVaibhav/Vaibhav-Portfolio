#!/usr/bin/env node
// Lessons a lane reads FIRST on its next run. One file per lane: ops/lessons/<lane>.md.
// Each entry has four parts: failure, cause, next action, evidence. Agent-written entries expire after 14 days
// unless the owner pins them. Owner corrections never expire. Rules change only by PR, never by a lesson.
//   node scripts/ops/lessons.mjs add --lane L --failure F --cause C --next N --evidence E [--by agent|owner]
//   node scripts/ops/lessons.mjs read --lane L        print live entries (run this first)
//   node scripts/ops/lessons.mjs prune --lane L       drop expired agent entries
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { istNow } from './ledger.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const TTL_DAYS = 14;
export const CAP = 12;
const file = (root, lane) => join(root, 'ops/lessons', `${lane}.json`);
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export function load(lane, root = ROOT) { return existsSync(file(root, lane)) ? JSON.parse(readFileSync(file(root, lane), 'utf8')) : []; }
export function live(entries, today = istNow().date) {
    return entries.filter((e) => e.by === 'owner' || e.pinned || dayDiff(e.date, today) <= TTL_DAYS);
}
export function add(lane, o, { root = ROOT, today = istNow().date } = {}) {
    for (const k of ['failure', 'cause', 'next', 'evidence']) if (!o[k] || o[k] === true) throw new Error(`a lesson needs --${k}`);
    const by = o.by === 'owner' ? 'owner' : 'agent';
    const entries = live(load(lane, root), today);
    entries.push({ date: today, by, failure: o.failure, cause: o.cause, next: o.next, evidence: o.evidence });
    const agent = entries.filter((e) => e.by === 'agent');
    while (agent.length > CAP) { const old = agent.shift(); entries.splice(entries.indexOf(old), 1); }
    mkdirSync(dirname(file(root, lane)), { recursive: true });
    writeFileSync(file(root, lane), JSON.stringify(entries, null, 2) + '\n');
    return entries;
}
export function render(entries) {
    return entries.map((e, i) => `${i + 1}. [${e.date}, ${e.by}] FAILURE: ${e.failure}\n   CAUSE: ${e.cause}\n   NEXT: ${e.next}\n   EVIDENCE: ${e.evidence}`).join('\n') || 'No lessons yet.';
}
function args(argv) { const o = {}; for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; return o; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const [cmd, ...rest] = process.argv.slice(2); const o = args(rest);
    try {
        if (!o.lane) throw new Error('--lane is required');
        if (cmd === 'add') { add(o.lane, o); console.log('lesson added'); }
        else if (cmd === 'read') console.log(render(live(load(o.lane))));
        else if (cmd === 'prune') { const k = live(load(o.lane)); mkdirSync(dirname(file(ROOT, o.lane)), { recursive: true }); writeFileSync(file(ROOT, o.lane), JSON.stringify(k, null, 2) + '\n'); console.log(`${k.length} kept`); }
        else throw new Error('usage: lessons.mjs add|read|prune --lane L');
    } catch (e) { console.error(e.message); process.exit(2); }
}
