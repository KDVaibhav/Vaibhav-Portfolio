#!/usr/bin/env node
// Run ledger. One small JSON file per run under ops/runs/<date>/, so two agents never
// write the same file and merges stay clean.
//   node scripts/ops/ledger.mjs log --lane <id> --outcome ok|quiet|findings|failed|skipped [--findings N] [--reported yes|no] [--ref TEXT] [--date YYYY-MM-DD] [--agent NAME]
//   node scripts/ops/ledger.mjs check [--date YYYY-MM-DD] [--now HH:MM] [--grace MIN] [--days N] [--json]
//   node scripts/ops/ledger.mjs lanes
// check lists lanes that were due and have no entry (MISSED), ran but did not report
// (UNREPORTED), or failed (FAILED). Exit 1 when it finds any.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dueToday, parseSchedules } from './schedules.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const OUTCOMES = ['ok', 'quiet', 'findings', 'failed', 'skipped'];

export function istNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

export function loadLanes(root = ROOT) {
    const f = join(root, 'SCHEDULES.md');
    const lanes = existsSync(f) ? parseSchedules(readFileSync(f, 'utf8')) : [];
    const x = join(root, 'ops/extra-lanes.json');
    if (existsSync(x)) for (const l of JSON.parse(readFileSync(x, 'utf8')).lanes) lanes.push({ state: 'active', days: null, ...l, extra: true });
    return lanes;
}

const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const addDays = (date, n) => { const [y, m, d] = date.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };

export function entriesFor(root, date, lane) {
    const dir = join(root, 'ops/runs', date);
    if (!existsSync(dir)) return [];
    return readdirSync(dir).filter((f) => f.startsWith(`${lane}--`) && f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

export function check({ root = ROOT, date, now, graceMin = 30, days = 1 } = {}) {
    const cur = istNow();
    const today = date || cur.date;
    const nowT = now || cur.time;
    const lanes = loadLanes(root);
    const problems = [];
    const unscheduled = lanes.filter((l) => l.state === 'active' && !l.time && !l.days).map((l) => l.lane);
    for (let i = days - 1; i >= 0; i--) {
        const d = addDays(today, -i);
        for (const lane of lanes) {
            if (!dueToday(lane, d)) continue;
            const past = d < today;
            const dueMin = lane.time ? mins(lane.time) + graceMin : 24 * 60 - 1;
            if (!past && mins(nowT) <= dueMin) continue;
            const es = entriesFor(root, d, lane.lane);
            if (!es.length) { problems.push({ kind: 'MISSED', date: d, lane: lane.lane, name: lane.name, planned: lane.time || 'by end of day' }); continue; }
            if (es.every((e) => e.outcome === 'failed')) problems.push({ kind: 'FAILED', date: d, lane: lane.lane, name: lane.name, ref: es[0].ref || '' });
            else if (es.some((e) => e.reported === 'no')) problems.push({ kind: 'UNREPORTED', date: d, lane: lane.lane, name: lane.name });
        }
    }
    return { date: today, now: nowT, lanesChecked: lanes.filter((l) => l.state === 'active').length, problems, unscheduled };
}

function parseArgs(argv) {
    const o = {};
    for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; o[k] = v; }
    return o;
}

export function logRun(o, root = ROOT) {
    const lanes = loadLanes(root);
    if (!lanes.some((l) => l.lane === o.lane)) throw new Error(`unknown lane "${o.lane}". Known: ${lanes.map((l) => l.lane).join(', ')}`);
    if (!OUTCOMES.includes(o.outcome)) throw new Error(`--outcome must be one of ${OUTCOMES.join(', ')}`);
    const cur = istNow();
    const date = o.date || cur.date;
    const entry = { lane: o.lane, date, at: `${date}T${cur.time}+05:30`, outcome: o.outcome, findings: Number(o.findings || 0), reported: o.reported === 'no' ? 'no' : 'yes', ...(o.ref ? { ref: String(o.ref) } : {}), ...(o.agent ? { agent: String(o.agent) } : {}) };
    const dir = join(root, 'ops/runs', date);
    mkdirSync(dir, { recursive: true });
    const file = join(dir, `${o.lane}--${cur.time.replace(':', '')}.json`);
    writeFileSync(file, JSON.stringify(entry, null, 2) + '\n');
    return file;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const [cmd, ...rest] = process.argv.slice(2);
    const o = parseArgs(rest);
    try {
        if (cmd === 'log') console.log(`wrote ${logRun(o)}`);
        else if (cmd === 'lanes') for (const l of loadLanes()) console.log(`${l.lane.padEnd(40)} ${l.state.padEnd(7)} ${(l.time || '-').padEnd(6)} ${l.days ? 'days ' + l.days.join(',') : 'daily'}${l.rollup ? ' (hourly: log one daily roll-up)' : ''}${l.extra ? ' (extra-lanes.json)' : ''}`);
        else if (cmd === 'check') {
            const r = check({ date: o.date, now: o.now, graceMin: Number(o.grace || 30), days: Number(o.days || 1) });
            if (o.json) console.log(JSON.stringify(r, null, 2));
            else {
                console.log(`Run ledger check, ${r.date} ${r.now} IST, ${r.lanesChecked} active lanes`);
                for (const p of r.problems) console.log(`  ${p.kind.padEnd(10)} ${p.date} ${p.lane} (${p.name}, planned ${p.planned || '-'})${p.ref ? ' ' + p.ref : ''}`);
                if (r.unscheduled.length) console.log(`  note: no time or day parsed for: ${r.unscheduled.join(', ')}`);
                console.log(r.problems.length ? `${r.problems.length} problem(s).` : 'All due lanes logged and reported.');
            }
            process.exit(r.problems.length ? 1 : 0);
        } else { console.error('usage: ledger.mjs log|check|lanes'); process.exit(2); }
    } catch (e) { console.error(e.message); process.exit(2); }
}
