#!/usr/bin/env node
// Drift checks for this repo. Three of them.
//
// 1. Scores over ops/scores/. A floor breach is flagged at once. A downward trend is flagged only after 8 scored
//    runs: the mean of the last 4 against the mean of the 4 before, worse by more than 10 percent, or 3 worsening
//    runs in a row. "Worse" follows the target: lower for a min metric, higher for a max metric.
//
// 2. Rule versions. Every file under agents/rules/ declares `Version:` and `Applies from:` in its header, and
//    names what it governs on a `Governs:` line. A rule governs a path when it says how to produce or maintain
//    it; a path a rule mentions in its prose is context, and a data file a rule reads is an input whose age says
//    nothing about whether the rule was followed. An artifact whose newest commit predates the newest rule
//    version that governs it is STALE: the rule moved and the thing the rule is about has not been written since.
//    A skill under agents/skills/ joins the sweep by declaring the same two header lines and a `Governs:` line.
//
// 3. The rules register. docs/me/rules.json is the machine-readable export of his private rules register, one record
//    per rule with a flag saying whether AGENTS.md must carry it. This check keeps the two in step, in both
//    directions: a flagged rule with no line in AGENTS.md, and a line in AGENTS.md with no rule behind it. A rule
//    that names a restricted company never reaches the export, so it is not expected in the file either.
//
//    node scripts/ops/drift.mjs check [--lane L] [--file-findings]        exit 1 when anything is flagged
//    node scripts/ops/drift.mjs artifacts [--file-findings] [--json]      exit 1 when any artifact is stale
//    node scripts/ops/drift.mjs rules [--json]                            exit 1 when AGENTS.md and the export disagree
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { history, targets } from './score.mjs';
import { add, loadAll } from './findings.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const MIN_RUNS = 8;
export const TOLERANCE = 0.1;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

export function drift(lane, { root = ROOT } = {}) {
    const hist = history(lane, root);
    const flags = [];
    if (!hist.length) return [{ lane, kind: 'NO SCORES', detail: 'no scored run yet' }];
    const last = hist[hist.length - 1];
    for (const [k, v] of Object.entries(last.metrics)) if (!v.pass) flags.push({ lane, kind: 'FLOOR BREACH', metric: k, detail: `${k} = ${v.value} on ${last.date} (min ${v.min ?? '-'}, max ${v.max ?? '-'})` });
    if (hist.length < MIN_RUNS) return flags;
    for (const k of Object.keys(last.metrics)) {
        const { min, max } = last.metrics[k];
        const sign = min != null && max == null ? 1 : max != null && min == null ? -1 : 0; // 1: higher is better
        if (!sign) continue;
        const vals = hist.map((h) => h.metrics[k]?.value).filter((x) => typeof x === 'number');
        if (vals.length < MIN_RUNS) continue;
        const recent = mean(vals.slice(-4)), before = mean(vals.slice(-8, -4));
        const worse = sign * (before - recent);
        if (before !== 0 && worse / Math.abs(before) > TOLERANCE) flags.push({ lane, kind: 'DRIFT', metric: k, detail: `${k}: last 4 runs average ${recent.toFixed(3)} vs ${before.toFixed(3)} before` });
        else if (sign * (vals[vals.length - 2] - vals[vals.length - 1]) > 0 && sign * (vals[vals.length - 3] - vals[vals.length - 2]) > 0 && sign * (vals[vals.length - 4] - vals[vals.length - 3]) > 0) flags.push({ lane, kind: 'DRIFT', metric: k, detail: `${k}: worse 3 runs in a row (${vals.slice(-4).join(', ')})` });
    }
    return flags;
}

// ---- Rule versions and the artifacts they govern -------------------------------------------------------------
// A rule change is only real once the things built under the old rule have been looked at. These functions make
// that look happen. They compare dates; they never read the artifact, so they cannot say whether it follows the
// rule. A commit after the rule changed proves someone wrote to the artifact, nothing more.
export const RULES_DIR = 'agents/rules';
export const SKILLS_DIR = 'agents/skills';
const HEADER_VERSION = /^[ \t]*version:[ \t]*(\d+(?:\.\d+)?)[ \t]*$/im;
const HEADER_FROM = /^[ \t]*applies[ -]from:[ \t]*(\d{4}-\d{2}-\d{2})[ \t]*$/im;
const HEADER_GOVERNS = /^[ \t]*governs:[ \t]*(.+)$/im;

export function ruleHeader(text) {
    const v = text.match(HEADER_VERSION), f = text.match(HEADER_FROM), g = text.match(HEADER_GOVERNS);
    return v && f ? { version: v[1], appliesFrom: f[1], governs: g ? g[1].split(',').map((s) => s.trim()).filter(Boolean) : null } : null;
}

// A declared path becomes an artifact only if it exists inside this repo. A placeholder such as
// `ops/scores/<lane>/<date>.json` keeps the directory before it, so the directory is the artifact.
function resolveArtifact(root, ruleFile, raw) {
    let t = raw.split('#')[0];
    const lt = t.indexOf('<');
    if (lt >= 0) t = t.slice(0, lt);
    t = t.replace(/[.,;:]+$/, '');
    if (!t) return null;
    for (const abs of [resolve(root, t), resolve(root, dirname(ruleFile), t)]) {
        const rel = relative(root, abs).split(sep).join('/');
        if (!rel || rel.startsWith('..')) continue;                  // outside the repo
        if (rel === 'agents' || rel.startsWith('agents/')) continue; // rules and their index are the rules, not artifacts
        if (!existsSync(abs)) continue;
        // A top-level area such as docs/ or scripts/ is a place, not an artifact: nothing can be said about
        // whether it follows a rule. Only a named file or a subdirectory is an artifact.
        if (!rel.includes('/') && statSync(abs).isDirectory()) continue;
        return rel;
    }
    return null;
}

export function ruleSet({ root = ROOT } = {}) {
    const rules = [];
    const rulesDir = join(root, RULES_DIR);
    if (existsSync(rulesDir)) {
        for (const name of readdirSync(rulesDir).filter((n) => n.endsWith('.md')).sort()) {
            const file = `${RULES_DIR}/${name}`;
            const text = readFileSync(join(root, file), 'utf8');
            const head = ruleHeader(text);
            // A rule file with no header is reported, never skipped: a new rule must not enter the set silently.
            // Its artifacts are the ones on its Governs line. Prose names nothing: a rule that reads a data file
            // is not thereby saying how to produce it, and flagging that file's age would be a false alarm.
            rules.push({ file, version: head?.version ?? null, appliesFrom: head?.appliesFrom ?? null, paths: head?.governs ?? [], declares: head?.governs !== null });
        }
    }
    const skillsDir = join(root, SKILLS_DIR);
    if (existsSync(skillsDir)) {
        for (const name of readdirSync(skillsDir).sort()) {
            const file = `${SKILLS_DIR}/${name}/SKILL.md`;
            if (!existsSync(join(root, file))) continue;
            const text = readFileSync(join(root, file), 'utf8');
            const head = ruleHeader(text);
            if (!head) continue;                                     // a skill joins the sweep only by opting in
            rules.push({ file, ...head, paths: head.governs ?? [] }); // a skill names what it governs, nothing is inferred
        }
    }
    return rules;
}

// artifact -> the newest rule version that names it. A path named by two rules is governed by the later one.
export function governedArtifacts(rules, { root = ROOT } = {}) {
    const artifacts = new Map();
    const ungoverned = [];
    const missing = [];
    for (const r of rules) {
        let named = 0;
        for (const raw of r.paths) {
            if (/^none$/i.test(raw.trim())) continue;                 // an explicit "this rule governs no file"
            const rel = resolveArtifact(root, r.file, raw);
            if (!rel) { missing.push({ rule: r.file, path: raw }); continue; }
            named++;
            const prev = artifacts.get(rel);
            if (!prev || (r.appliesFrom && (!prev.appliesFrom || r.appliesFrom > prev.appliesFrom))) {
                artifacts.set(rel, { rule: r.file, appliesFrom: r.appliesFrom, version: r.version });
            }
        }
        if (!named) ungoverned.push(r.file);
    }
    return { artifacts, ungoverned, missing };
}

export function gitLastCommit(root, path) {
    try {
        return execFileSync('git', ['-C', root, 'log', '-1', '--format=%ad', '--date=short', '--', path], { encoding: 'utf8' }).trim() || null;
    } catch { return null; }
}

export function staleArtifacts({ root = ROOT, lastCommit = gitLastCommit } = {}) {
    const rules = ruleSet({ root });
    const { artifacts, ungoverned, missing } = governedArtifacts(rules, { root });
    const missingHeader = rules.filter((r) => !r.appliesFrom).map((r) => r.file);
    const stale = [], fresh = [], unversioned = [];
    for (const path of [...artifacts.keys()].sort()) {
        const g = artifacts.get(path);
        const last = lastCommit(root, path);
        const row = { path, lastCommit: last, rule: g.rule, appliesFrom: g.appliesFrom };
        if (!last) unversioned.push(row);                            // untracked or never committed: no date to compare
        else if (g.appliesFrom && last < g.appliesFrom) stale.push(row);
        else fresh.push(row);
    }
    return { rules, covered: [...artifacts.keys()].sort(), ungoverned, missing, missingHeader, stale, fresh, unversioned };
}

export const COVERAGE_NOTE = [
    'covers only what a rule lists on its Governs line: the files and directories it says how to produce or maintain. A path a rule mentions in its prose is context, and a data file it reads is an input, so neither is flagged.',
    'does not cover: any tracked file no rule governs (all of content/, most of docs/, research output), the rule files themselves, or the live Google Sheet, which is not a tracked file.',
    'does not check content: a commit after the rule changed only means someone wrote to the artifact, not that it follows the rule.',
].join(' ');

// ---- The rules register and AGENTS.md -------------------------------------------------------------------------
// docs/me/rules.json is written by scripts/ops/rules-export.mjs from the private register. AGENTS.md is the rules
// file any agent reads. Two failures matter and they point opposite ways:
//   - a rule the export flags for this file has no line here: the file is behind the rules he has given;
//   - a line here carries a slug no rule behind it flags: the file is asserting something nobody said.
// A numbered rule must carry a slug or be tagged [default], because a default is my own judgement and has no
// register entry to point at. What this cannot see: a rule he stated in chat that nobody wrote down. That is the
// reading step in schedules/repo-reconcile.md, check 7.
export const REGISTER_EXPORT = 'docs/me/rules.json';
export const RULES_FILE = 'AGENTS.md';
const MARKER = /<!--\s*rule:\s*([^>]*?)\s*-->/g;

export function parseRulesFile(text) {
    const markers = [];
    const numbered = [];
    text.split('\n').forEach((raw, i) => {
        const slugs = [...raw.matchAll(MARKER)].flatMap((m) => m[1].split(',').map((x) => x.trim()).filter(Boolean));
        for (const slug of slugs) markers.push({ slug, line: i + 1 });
        const n = raw.match(/^(\d+)\.\s+(.*)$/);
        if (n) numbered.push({ n: +n[1], line: i + 1, slugs, isDefault: /\[default\]/.test(n[2]) });
    });
    return { markers, numbered };
}

export function rulesDrift({ root = ROOT } = {}) {
    const empty = { problems: [], published: 0, withheld: 0, carried: 0, checks: 0, marked: 0, numbered: 0 };
    const regPath = join(root, REGISTER_EXPORT);
    const filePath = join(root, RULES_FILE);
    if (!existsSync(regPath)) return { ...empty, checks: 1, problems: [{ kind: 'NO EXPORT', detail: `${REGISTER_EXPORT} is missing; run node scripts/ops/rules-export.mjs` }] };
    if (!existsSync(filePath)) return { ...empty, checks: 1, problems: [{ kind: 'NO FILE', detail: `${RULES_FILE} is missing` }] };

    const reg = JSON.parse(readFileSync(regPath, 'utf8'));
    const rules = reg.rules ?? [];
    const flagged = rules.filter((r) => r.inAgents);
    const { markers, numbered } = parseRulesFile(readFileSync(filePath, 'utf8'));
    const bySlug = new Map(rules.filter((r) => r.slug).map((r) => [r.slug, r]));
    const marked = new Set(markers.map((m) => m.slug));
    const problems = [];
    let checks = 0;

    for (const r of flagged) {
        checks++;
        if (!r.slug) { problems.push({ kind: 'NO SLUG', detail: `"${r.rule}" is flagged for ${RULES_FILE} and the export gives it no slug` }); continue; }
        if (!marked.has(r.slug)) problems.push({ kind: 'NOT IN FILE', slug: r.slug, detail: `"${r.rule}" (${r.source}, ${r.date})` });
    }
    const seen = new Set();
    for (const m of markers) {
        checks++;
        if (seen.has(m.slug)) problems.push({ kind: 'DUPLICATE', slug: m.slug, detail: `${RULES_FILE} line ${m.line} carries a slug another line already carries` });
        seen.add(m.slug);
        const r = bySlug.get(m.slug);
        if (!r || !r.inAgents) problems.push({ kind: 'NO SOURCE', slug: m.slug, detail: `${RULES_FILE} line ${m.line} carries a slug that no rule in ${REGISTER_EXPORT} flags for this file` });
    }
    for (const n of numbered) {
        checks++;
        if (n.slugs.length || n.isDefault) continue;
        problems.push({ kind: 'UNTAGGED', detail: `${RULES_FILE} rule ${n.n} (line ${n.line}) carries no register slug and is not tagged [default]` });
    }
    return { problems, published: rules.length, withheld: reg.withheld?.count ?? 0, carried: flagged.length, checks, marked: markers.length, numbered: numbered.length };
}

function args(argv) { const o = {}; for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; return o; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const [cmd, ...rest] = process.argv.slice(2); const o = args(rest);
    if (cmd === 'artifacts') {
        const r = staleArtifacts();
        if (o.json) { console.log(JSON.stringify(r, null, 2)); process.exit(r.stale.length ? 1 : 0); }
        console.log(`Rule-version sweep: ${r.rules.length} rule source(s), ${r.covered.length} artifact(s) governed, ${r.stale.length} stale.`);
        for (const s of r.stale) console.log(`  STALE  ${s.path} - last commit ${s.lastCommit}, rule ${s.rule} applies from ${s.appliesFrom}`);
        if (r.missingHeader.length) console.log(`  NO HEADER (add Version: and Applies from:): ${r.missingHeader.join(', ')}`);
        if (r.ungoverned.length) console.log(`  GOVERNS NO TRACKED PATH (Governs: none, or a path that is not in this repo): ${r.ungoverned.join(', ')}`);
        if (r.missing.length) console.log(`  DECLARED BUT NOT IN THIS REPO: ${r.missing.map((x) => `${x.path} (${x.rule})`).join(', ')}`);
        if (r.unversioned.length) console.log(`  NOT COMMITTED (no date to compare): ${r.unversioned.map((u) => u.path).join(', ')}`);
        console.log(`  covered: ${r.covered.join(', ')}`);
        console.log(`  ${COVERAGE_NOTE}`);
        if (o['file-findings']) for (const s of r.stale) {
            const title = `stale artifact: ${s.path}`;
            if (!loadAll().some((x) => x.title === title && x.state !== 'fixed' && x.state !== 'wontfix')) add({ title, source: 'scripts/ops/drift.mjs', note: `last commit ${s.lastCommit}, ${s.rule} applies from ${s.appliesFrom}` });
        }
        process.exit(r.stale.length ? 1 : 0);
    }
    if (cmd === 'rules') {
        const r = rulesDrift();
        const pass = r.checks - r.problems.length;
        if (o.json) { console.log(JSON.stringify({ published: r.published, withheld: r.withheld, carried: r.carried, marked: r.marked, numbered: r.numbered, total: r.checks, pass, problems: r.problems })); process.exit(r.problems.length ? 1 : 0); }
        console.log(`Rules register: ${r.published} rule(s) exported, ${r.withheld} withheld in the private register, ${r.carried} carried by ${RULES_FILE} in ${r.marked} line(s), ${r.numbered} numbered rule(s).`);
        for (const p of r.problems) console.log(`  ${p.kind.padEnd(12)} ${p.slug ? `${p.slug}: ` : ''}${p.detail}`);
        console.log(r.problems.length ? `  ${r.problems.length} problem(s): ${RULES_FILE} and the register disagree.` : `  No problem: every flagged rule has a line here, and every line here has a rule behind it.`);
        process.exit(r.problems.length ? 1 : 0);
    }
    if (cmd !== 'check') { console.error('usage: drift.mjs check [--lane L] [--file-findings] | drift.mjs artifacts [--file-findings] [--json] | drift.mjs rules [--json]'); process.exit(2); }
    const lanes = o.lane ? [o.lane] : Object.keys(targets());
    const all = lanes.flatMap((l) => drift(l));
    for (const f of all) {
        console.log(`  ${f.kind.padEnd(13)} ${f.lane}: ${f.detail}`);
        if (o['file-findings'] && f.kind !== 'NO SCORES') {
            const title = `${f.lane} ${f.kind.toLowerCase()}: ${f.metric}`;
            if (!loadAll().some((x) => x.title === title && x.state !== 'fixed' && x.state !== 'wontfix')) add({ title, source: 'scripts/ops/drift.mjs', note: f.detail });
        }
    }
    console.log(all.length ? `${all.length} flag(s).` : 'No drift and no floor breach.');
    process.exit(all.length ? 1 : 0);
}
