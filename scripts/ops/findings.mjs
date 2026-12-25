#!/usr/bin/env node
// Findings register. One JSON file per finding under ops/findings/, so agents never edit
// the same file. A finding keeps its id, owner, state and how often it came back.
//   node scripts/ops/findings.mjs add --title T --source S [--owner NAME] [--note N]
//   node scripts/ops/findings.mjs seen --id F-001 [--note N]       (it came back: repeat+1, last_seen today)
//   node scripts/ops/findings.mjs set --id F-001 [--state acked|fixed|wontfix] [--owner NAME] [--note N]
//   node scripts/ops/findings.mjs list [--all] [--json]
//   node scripts/ops/findings.mjs check [--stale-days 14]
// Rules: owner "unassigned" is allowed only while state is "new". A finding can move to
// acked, fixed or wontfix only with a named owner. The register does not change what a
// run reports to the owner; it gives every repeat finding one id to point at.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { istNow } from './ledger.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const STATES = ['new', 'acked', 'fixed', 'wontfix'];
const dir = (root) => join(root, 'ops/findings');

export function loadAll(root = ROOT) {
    if (!existsSync(dir(root))) return [];
    return readdirSync(dir(root)).filter((f) => /^F-\d+\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(join(dir(root), f), 'utf8')));
}
const save = (root, f) => { mkdirSync(dir(root), { recursive: true }); writeFileSync(join(dir(root), `${f.id}.json`), JSON.stringify(f, null, 2) + '\n'); };

export function add(o, root = ROOT) {
    if (!o.title || !o.source) throw new Error('add needs --title and --source');
    const all = loadAll(root);
    const n = all.reduce((m, f) => Math.max(m, Number(f.id.slice(2))), 0) + 1;
    const today = istNow().date;
    const f = { id: `F-${String(n).padStart(3, '0')}`, title: o.title, source: o.source, state: 'new', owner: o.owner || 'unassigned', first_seen: o.first_seen || today, last_seen: o.last_seen || today, repeats: 0, notes: o.note ? [`${today}: ${o.note}`] : [] };
    save(root, f);
    return f;
}
export function seen(o, root = ROOT) {
    const f = loadAll(root).find((x) => x.id === o.id);
    if (!f) throw new Error(`no finding ${o.id}`);
    f.last_seen = istNow().date; f.repeats += 1;
    if (o.note) f.notes.push(`${f.last_seen}: ${o.note}`);
    save(root, f); return f;
}
export function set(o, root = ROOT) {
    const f = loadAll(root).find((x) => x.id === o.id);
    if (!f) throw new Error(`no finding ${o.id}`);
    if (o.state && !STATES.includes(o.state)) throw new Error(`--state must be one of ${STATES.join(', ')}`);
    if (o.owner) f.owner = o.owner;
    if (o.state) f.state = o.state;
    if (f.state !== 'new' && f.owner === 'unassigned') throw new Error(`${f.id}: name an owner before moving it to ${f.state}`);
    if (o.note) f.notes.push(`${istNow().date}: ${o.note}`);
    f.updated = istNow().date;
    save(root, f); return f;
}
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
export function check({ root = ROOT, staleDays = 14, today = istNow().date } = {}) {
    const problems = [];
    for (const f of loadAll(root)) {
        if (f.state === 'fixed' || f.state === 'wontfix') {
            if (dayDiff(f.last_seen, today) <= 2 && f.updated && dayDiff(f.updated, f.last_seen) > 0) problems.push({ id: f.id, kind: 'REOPENED', title: f.title });
            continue;
        }
        if (f.owner === 'unassigned') problems.push({ id: f.id, kind: 'NO OWNER', title: f.title, age: dayDiff(f.first_seen, today) });
        else if (dayDiff(f.updated || f.first_seen, today) > staleDays) problems.push({ id: f.id, kind: 'STALE', title: f.title, age: dayDiff(f.updated || f.first_seen, today) });
    }
    return problems;
}

function parseArgs(argv) {
    const o = {};
    for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) { const k = argv[i].slice(2).replace(/-/g, '_'); const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; o[k] = v; }
    return o;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const [cmd, ...rest] = process.argv.slice(2);
    const o = parseArgs(rest);
    try {
        if (cmd === 'add') console.log(`added ${add(o).id}`);
        else if (cmd === 'seen') { const f = seen(o); console.log(`${f.id} seen again, repeats ${f.repeats}`); }
        else if (cmd === 'set') { const f = set(o); console.log(`${f.id} ${f.state}, owner ${f.owner}`); }
        else if (cmd === 'list') {
            const rows = loadAll().filter((f) => o.all || f.state === 'new' || f.state === 'acked');
            if (o.json) console.log(JSON.stringify(rows, null, 2));
            else { for (const f of rows) console.log(`${f.id}  ${f.state.padEnd(7)} owner ${f.owner.padEnd(12)} seen ${f.last_seen} x${f.repeats + 1}  ${f.title}`); console.log(`${rows.length} finding(s).`); }
        } else if (cmd === 'check') {
            const p = check({ staleDays: Number(o.stale_days || 14) });
            for (const x of p) console.log(`  ${x.kind.padEnd(9)} ${x.id} ${x.title}${x.age != null ? ` (${x.age} days)` : ''}`);
            console.log(p.length ? `${p.length} problem(s).` : 'Every open finding has an owner and is moving.');
            process.exit(p.length ? 1 : 0);
        } else { console.error('usage: findings.mjs add|seen|set|list|check'); process.exit(2); }
    } catch (e) { console.error(e.message); process.exit(2); }
}
