#!/usr/bin/env node
// Exports the private rules register to docs/me/rules.json: one record per rule, each carrying whether AGENTS.md
// must carry it.
//
//   node scripts/ops/rules-export.mjs --source <path to the register's src/rules.ts> [--out docs/me/rules.json]
//
// The register is a private File holding his standing rules with the date he said each one and his exact words. It
// is not in this repository and never will be: some of its rules name a restricted company, and this repository is
// public. This script is the bridge. It reads the register source, decides which rules may be published here, and
// writes the machine-readable export that scripts/ops/drift.mjs checks AGENTS.md against.
//
// Two things are deliberately left out of the export:
//   - his exact words. The date and the quote stay in the private File; this repository gets the one-line rule.
//   - the rules that cannot be published. A rule that names a restricted company, describes its internals, or is
//     private to a person is counted in the export and not written into it. A company rule that slipped through
//     would break the one rule this repository is built around, so the count is in the file where a reader sees it.
//
// The decisions below are the judgement part, one line per rule this file carries. They are here, not in the
// generated file, so a change to which rules AGENTS.md carries shows up in the diff of this script.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_SOURCE = '/workspace/rules-register/src/rules.ts';
const OUT = 'docs/me/rules.json';

// ---- The decisions ---------------------------------------------------------------------------------------------
// One line per register rule that AGENTS.md carries. `match` is a distinctive part of the rule's one-line text; the
// export fails if it matches no rule or more than one, so a rewritten rule cannot silently lose its flag. `slug` is
// the name AGENTS.md puts in its `<!-- rule: slug -->` marker.
export const DECISIONS = [
    // How he wants to be asked and told.
    { match: 'Ask with multiple-choice questions', slug: 'ask-in-options' },
    { match: 'Explain in simple words, and define each term', slug: 'explain-simply' },
    { match: 'Start from the basics', slug: 'basics-first' },
    { match: 'Give pros and cons for each option', slug: 'pros-and-cons' },
    { match: 'For steps I do myself', slug: 'his-steps-numbered' },
    { match: 'Ping progress on a long task', slug: 'ping-progress' },
    { match: 'Send deliverables as Instinct Files', slug: 'deliverables-as-files' },
    { match: 'Every File carries infographics', slug: 'files-carry-infographics' },
    { match: 'Show a sample of 5 to 10', slug: 'sample-first' },
    { match: 'Critique the work yourself', slug: 'critique-first' },
    { match: 'Never claim a capability you do not have', slug: 'no-unclaimed-capability' },
    { match: 'Every number and claim needs a source', slug: 'source-every-number' },
    { match: 'Findings go in the chat', slug: 'findings-in-chat' },
    // Git and the shape of the work.
    { match: 'Work on the instinct branch', slug: 'instinct-branch-only' },
    { match: 'A working branch always has an open PR', slug: 'open-pr-when-missing' },
    { match: 'Never push to main, and never merge', slug: 'never-push-main' },
    { match: 'Before any write, fetch main', slug: 'sync-main-first' },
    { match: 'Check the live PR state', slug: 'live-pr-state' },
    { match: 'A PR description must match its whole diff', slug: 'pr-body-matches-diff' },
    { match: '"Done" means a direct file link', slug: 'done-means-link-and-pr' },
    { match: 'Do real git work', slug: 'real-git-not-browser' },
    { match: 'Commit work sources so a reset', slug: 'commit-sources-no-video' },
    { match: 'Deploy from main only', slug: 'deploy-from-main' },
    // How the work is done.
    { match: 'Read the repo thoroughly', slug: 'read-the-code' },
    { match: 'One source of truth. No parallel', slug: 'upgrade-not-parallel' },
    { match: 'Completed work is deleted from docs', slug: 'delete-finished-work' },
    { match: 'Check what already exists before building', slug: 'check-what-exists' },
    { match: 'Re-verify a finding against current main', slug: 'reverify-finding' },
    { match: 'A new file needs a reason', slug: 'new-file-needs-reason' },
    { match: 'Reconcile a stale doc before adding', slug: 'reconcile-in-place' },
    // What may go in the copy.
    { match: 'The restricted names never appear', slug: 'no-restricted-names' },
    { match: 'My own lessons from those companies', slug: 'unnamed-lessons-ok' },
    { match: 'Nothing may read as being about', slug: 'no-employer-internals' },
    { match: 'No location in the public bio', slug: 'no-location' },
    { match: 'Drafts stay pending', slug: 'drafts-stay-pending' },
    { match: 'Every item is labelled', slug: 'label-claim-source' },
    { match: 'No invented numbers', slug: 'no-invented-numbers' },
    { match: 'These rules are not mine alone', slug: 'usable-by-any-agent' },
];

// A rule that is not carried by AGENTS.md gets a reason, so a reader can argue with the decision instead of having
// to guess it. One reason per area, overridden where the area reason would be wrong.
export const AREA_WHY = {
    talk: "a rule for Instinct's chat with him, not for working in this repository",
    active: 'how Instinct runs its own lanes, not how to work in this repository',
    repos: 'not written in AGENTS.md',
    cal: 'his calendar, which Instinct keeps; not a rule for this repository',
    access: 'about accounts and secrets, not about this repository',
    sched: "how Instinct's schedules run, not how to work in this repository",
    brand: 'about his personal brand and posting, not about working in this repository',
    people: 'about a connection with another person; not a rule for this repository',
};

export const WHY_OVERRIDES = [
    // Repo rules that another rule file carries.
    { match: 'Resolve merge conflicts yourself', why: 'carried by agents/rules/git-rules.md, which gives the conflict steps; not restated in AGENTS.md' },
    { match: 'Agent rules live in the repo agents/ folder', why: 'carried by agents/README.md, which describes the folder; not restated in AGENTS.md' },
    // Repo-adjacent rules about a lane or an account rather than a file here.
    { match: 'A new kind of repo change needs my explicit OK', why: 'about what a lane may take on, not how to work in the repo once assigned' },
    { match: 'Trial third-party code in your own scratch', why: 'about what a lane may commit, not how to work in the repo once assigned' },
    { match: 'One live GitHub token', why: "about Instinct's own GitHub account, not this repository" },
    { match: 'GitHub notifications cover PRs', why: "about the agent account's notifications, not this repository" },
    { match: 'We run the tests and evals ourselves', why: 'about running evals by hand instead of on GitHub Actions; this repository has no CI' },
    // Engineering rules stated for the product repository.
    { match: 'Fix at the root and verify end to end', why: "stated for the product repository's code work; not written here" },
    { match: 'Flows set themselves up', why: "stated for the product repository's scripts; not written here" },
    { match: 'A long-running process prints progress logs', why: "stated for the product repository's long runs; not written here" },
    { match: 'Coverage is not quality', why: "stated for the product repository's tests; this repository's tests are the rule tests under scripts/" },
    { match: 'Greenfield projects carry no legacy path', why: 'stated for a new product project; not written here' },
    { match: 'An audit opens every page and button', why: "stated for a UI audit of the product app; not written here" },
    // Brand rules about channels and posting.
    { match: 'My real name and my own voice', why: 'about his personal-brand voice, not about working in this repository' },
    { match: 'Approved drafts queue into Postiz', why: 'about posting to his social channels, not this repository' },
    { match: 'The queue runs on one command', why: 'about posting to his social channels, not this repository' },
    { match: 'Slots: LinkedIn', why: 'about posting to his social channels, not this repository' },
    { match: 'Facebook and the portfolio site are posted by hand', why: 'about posting to his social channels, not this repository' },
    { match: 'ICP: early-stage founders', why: 'about his audience, not about working in this repository' },
    { match: 'Dual track: India and global', why: 'about his audience, not about working in this repository' },
    { match: 'Five to seven posts a week', why: 'about his posting volume, not about working in this repository' },
    { match: 'An achievements list, one proof link each', why: 'about docs/me/achievements.md, which its own gate checks' },
    { match: 'Opinions come only from approved takes', why: 'carried by agents/rules/personal-repo-rules.md' },
    { match: 'Domestic politics is research only', why: 'carried by agents/rules/personal-repo-rules.md' },
    { match: 'The denylist gate runs before every push', why: 'carried by agents/rules/git-rules.md, which gives the check before every push' },
    // Schedules that name a file here.
    { match: 'SCHEDULES.md stays an index of cadences', why: 'carried by SCHEDULES.md and agents/README.md, which describe the index' },
];

// Rules that are not published at all, by area or by a phrase in the rule. Everything else that is not decided
// above is published with `inAgents: false` and its reason.
export const WITHHOLD_AREAS = new Set(['company']);
export const WITHHOLD_MATCH = ['The connection is my mom'];

// ---- Reading the register --------------------------------------------------------------------------------------
// The register source is a TypeScript file with one rule object per line, in the shape
//   { t: 'the rule', s: source, d: 'date', q: 'his words', k: 'quoted' }
// where `s` is either a quoted string or one of the path constants above the areas, and `q` is present only when he
// said it. This reads that shape directly: there is no build step here, and a change to the shape should fail loudly
// rather than quietly export nothing.
const RULE = /\{\s*t:\s*'((?:[^\\']|\\.)*)',\s*s:\s*(?:'((?:[^\\']|\\.)*)'|(\w+)),\s*d:\s*'((?:[^\\']|\\.)*)',\s*(?:q:\s*'((?:[^\\']|\\.)*)',\s*)?k:\s*'(\w+)'\s*\}/g;
const unescape = (s) => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\'/g, "'").replace(/\\\\/g, '\\');

export function parseRegister(text) {
    const consts = {};
    for (const m of text.matchAll(/^const (\w+) = '([^']*)';$/gm)) consts[m[1]] = m[2];
    const areas = [...text.matchAll(/key:\s*'(\w+)',\s*\n?\s*title:/g)].map((m) => ({ key: m[1], at: m.index }));
    const openAt = text.indexOf('export const openQuestions');
    const rules = [];
    // Open questions are written one field per line, so the one-line shape above never matches them. They are
    // counted from their own block and are not rules: an open question is a decision not yet made.
    const open = openAt > 0 ? (text.slice(openAt).match(/k:\s*'open'/g) ?? []).length : 0;
    for (const m of text.matchAll(RULE)) {
        if (openAt > 0 && m.index > openAt) continue;
        const area = areas.filter((a) => a.at < m.index).pop()?.key ?? 'unknown';
        rules.push({
            area,
            t: unescape(m[1]),
            s: m[2] !== undefined ? unescape(m[2]) : (consts[m[3]] ?? m[3]),
            d: unescape(m[4]),
            k: m[6],
        });
    }
    return { rules, open, areas: areas.map((a) => a.key) };
}

// A source path can carry a phone number, which has no business in a public repository.
const safeSource = (s) => s.replace(/\+?\d[\d\s-]{8,}\d/g, '<number>');

// ---- Building the export --------------------------------------------------------------------------------------
export function buildExport({ source, denylist }) {
    const { rules, open } = parseRegister(readFileSync(source, 'utf8'));
    if (!rules.length) throw new Error(`no rules read from ${source}: the register source changed shape`);
    const restricted = (denylist?.rules ?? []).filter((r) => r.severity === 'error').map((r) => ({ id: r.id, re: new RegExp(r.pattern, r.flags ?? '') }));

    const decided = new Map();
    for (const d of DECISIONS) {
        const hits = rules.filter((r) => r.t.includes(d.match));
        if (hits.length !== 1) throw new Error(`decision "${d.match}" matches ${hits.length} register rules, wanted 1: fix the match string or the decision`);
        if ([...decided.values()].includes(d.slug)) throw new Error(`slug "${d.slug}" is used twice`);
        decided.set(hits[0], d.slug);
    }

    const published = [];
    const withheld = { count: 0, restricted: 0, company: 0, private: 0 };
    for (const r of rules) {
        const whyHeld = WITHHOLD_AREAS.has(r.area) ? 'company' : WITHHOLD_MATCH.some((m) => r.t.includes(m)) ? 'private' : restricted.some((x) => x.re.test(r.t)) ? 'restricted' : null;
        if (whyHeld) { withheld.count++; withheld[whyHeld]++; continue; }
        const slug = decided.get(r);
        const row = { area: r.area, rule: r.t, source: safeSource(r.s), date: r.d, kind: r.k, inAgents: !!slug };
        if (slug) row.slug = slug;
        if (!slug) row.why = (WHY_OVERRIDES.find((o) => r.t.includes(o.match))?.why) ?? (r.k === 'inferred' ? 'my inference, not his words; it stays in the register' : AREA_WHY[r.area] ?? 'not written in AGENTS.md');
        published.push(row);
    }

    const out = {
        _what: 'Machine-readable export of his standing rules: one record per rule, each saying whether AGENTS.md must carry it. Generated by scripts/ops/rules-export.mjs from the private register; do not edit by hand. The date he said each rule and his exact words stay in the private register.',
        _check: 'node scripts/ops/drift.mjs rules',
        counts: { register: rules.length, published: published.length, withheld: withheld.count, inAgents: published.filter((r) => r.inAgents).length, openQuestions: open },
        withheld: {
            count: withheld.count,
            why: `not published here: ${withheld.company} describe a restricted company or its internals, ${withheld.private} are private to a person, ${withheld.restricted} match a restricted name in docs/me/denylist.json. They stay in the private register, and AGENTS.md is not expected to carry them.`,
        },
        rules: published,
    };

    // The export itself is checked against the same list that governs the drafts: a rule that names a restricted
    // company must not reach this repository, whatever the reason it was included.
    const text = JSON.stringify(out, null, 2);
    const leak = restricted.find((x) => x.re.test(text));
    if (leak) throw new Error(`the export would publish a restricted name (${leak.id}); withhold that rule`);
    return { out, counts: out.counts };
}

function arg(argv, name) { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : null; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const source = arg(process.argv.slice(2), 'source') ?? DEFAULT_SOURCE;
    const outPath = resolve(ROOT, arg(process.argv.slice(2), 'out') ?? OUT);
    if (!existsSync(source)) { console.error(`No register source at ${source}. Pass --source <path to its src/rules.ts>.`); process.exit(2); }
    const denyPath = resolve(ROOT, 'docs/me/denylist.json');
    const denylist = existsSync(denyPath) ? JSON.parse(readFileSync(denyPath, 'utf8')) : null;
    const { out, counts } = buildExport({ source, denylist });
    writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
    console.log(`Wrote ${outPath}: ${counts.published} of ${counts.register} rule(s) published, ${counts.withheld} withheld, ${counts.inAgents} flagged for AGENTS.md.`);
}
