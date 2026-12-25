#!/usr/bin/env node
// Scores a lane against its target in ops/targets.json. Deterministic: every value comes from a file or git,
// never from an agent's opinion. One file per lane per day under ops/scores/<lane>/<date>.json.
//   node scripts/ops/score.mjs run --lane <id> [--date YYYY-MM-DD]     compute, write, print, exit 1 on a floor breach
//   node scripts/ops/score.mjs show --lane <id> [--last N]
// Metric kinds: evals-log (pass share of the latest results.jsonl line), days-since-commit (path),
// daily-count (items for the date: heading regex in a file, or files matching a glob prefix).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { istNow } from './ledger.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const targets = (root = ROOT) => JSON.parse(readFileSync(join(root, 'ops/targets.json'), 'utf8')).lanes;

function walk(o, acc = { p: 0, t: 0 }) {
    if (o && typeof o === 'object') {
        const p = o.passed ?? o.pass, t = o.total;
        if (typeof p === 'number' && typeof t === 'number') { acc.p += p; acc.t += t; }
        else for (const v of Object.values(o)) walk(v, acc);
    }
    return acc;
}
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export function measure(m, { root = ROOT, date }) {
    if (m.kind === 'evals-log') {
        const f = join(root, m.path || 'evals/results.jsonl');
        const lines = existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(Boolean) : [];
        if (!lines.length) return null;
        const row = JSON.parse(lines[lines.length - 1]);
        const a = walk(m.part ? row[m.part] ?? {} : { scores: row.scores, gates: row.gates, more: row.more });
        return a.t ? Math.round((a.p / a.t) * 10000) / 10000 : null;
    }
    if (m.kind === 'days-since-commit') {
        try {
            const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', m.path], { cwd: root, encoding: 'utf8' }).trim();
            return d ? dayDiff(d, date) : null;
        } catch { return null; }
    }
    if (m.kind === 'daily-count') {
        if (m.file) {
            const f = join(root, m.file.replace('{date}', date));
            return existsSync(f) ? (readFileSync(f, 'utf8').match(new RegExp(m.heading, 'gm')) || []).length : 0;
        }
        const out = [];
        const rec = (d) => { for (const e of existsSync(d) ? readdirSync(d, { withFileTypes: true }) : []) e.isDirectory() ? rec(join(d, e.name)) : e.name.startsWith(date) && e.name.endsWith('.md') && out.push(e.name.slice(date.length + 1).replace(/\.md$/, '').replace(/-script$/, '')); };
        rec(join(root, m.dir));
        return new Set(out).size; // one idea can appear on several channels
    }
    throw new Error(`unknown metric kind ${m.kind}`);
}

export function score(lane, { root = ROOT, date = istNow().date, write = true } = {}) {
    const t = targets(root)[lane];
    if (!t) throw new Error(`no target for lane ${lane}`);
    const metrics = {};
    for (const [name, m] of Object.entries(t.metrics)) {
        const value = measure(m, { root, date });
        const okMin = m.min == null || (value != null && value >= m.min);
        const okMax = m.max == null || (value != null && value <= m.max);
        metrics[name] = { value, min: m.min ?? null, max: m.max ?? null, pass: value != null && okMin && okMax };
    }
    const res = { lane, date, target: t.target, metrics, pass: Object.values(metrics).every((x) => x.pass), judge: null };
    if (write) {
        const dir = join(root, 'ops/scores', lane);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, `${date}.json`), JSON.stringify(res, null, 2) + '\n');
    }
    return res;
}
export function history(lane, root = ROOT) {
    const dir = join(root, 'ops/scores', lane);
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))) : [];
}

function args(argv) { const o = {}; for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; return o; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const [cmd, ...rest] = process.argv.slice(2); const o = args(rest);
    try {
        if (cmd === 'run') {
            const r = score(o.lane, { date: o.date });
            console.log(`${r.lane} ${r.date}: ${r.pass ? 'PASS' : 'FLOOR BREACH'}  (target: ${r.target})`);
            for (const [k, v] of Object.entries(r.metrics)) console.log(`  ${v.pass ? 'ok  ' : 'FAIL'} ${k} = ${v.value}  (min ${v.min ?? '-'}, max ${v.max ?? '-'})`);
            process.exit(r.pass ? 0 : 1);
        } else if (cmd === 'show') {
            for (const r of history(o.lane).slice(-Number(o.last || 10))) console.log(`${r.date} ${r.pass ? 'pass' : 'FAIL'} ${Object.entries(r.metrics).map(([k, v]) => `${k}=${v.value}`).join(' ')}`);
        } else { console.error('usage: score.mjs run|show --lane ID'); process.exit(2); }
    } catch (e) { console.error(e.message); process.exit(2); }
}
