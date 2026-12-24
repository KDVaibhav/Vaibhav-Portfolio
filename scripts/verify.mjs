#!/usr/bin/env node
/**
 * The gate. Scans every draft under content/ and reports READY or BLOCKED.
 *
 *   Gate 1  Stealth denylist (docs/me/denylist.json). Errors block.
 *   Gate 2  AI slop: banned vocab, banned patterns, AI tells (lib/gate-rules.mjs).
 *   Gate 3  Cliches and engagement bait. Errors block.
 *   Gate 4  Craft smells: crutch adverbs, run-on sentences (>28 words), double spaces. Warnings.
 *   Gate 5  Biographical claims without an [A] tag (PERSONAL-TRUTH traceability). Warnings.
 *   Gate 6  Frontmatter: status must be pending | approved | posted.
 *
 * Escape hatch: a line containing `gate-ok:<rule-id>` skips that rule on that
 * line. Use it to quote someone accurately, never to ship a denylisted hint.
 *
 * Usage: node scripts/verify.mjs [file-or-dir]   (default: content/)
 * Exit code is non-zero when any draft is BLOCKED.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  BANNED_VOCAB, BANNED_PATTERNS, AI_TELL_PATTERNS,
  CLICHE_PATTERNS, CRUTCH_ADVERBS, BIO_CLAIM_PATTERN,
} from './lib/gate-rules.mjs';

const ROOT = process.cwd();
const target = process.argv[2] || 'content';
const VALID_STATUS = new Set(['pending', 'approved', 'posted']);

const denylist = JSON.parse(readFileSync(join(ROOT, 'docs/me/denylist.json'), 'utf8'));
const denyRules = denylist.rules.filter(r => r.pattern);
const pendingRules = denylist.rules.filter(r => !r.pattern);

function* walk(p) {
  for (const name of readdirSync(p)) {
    const full = join(p, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (name.endsWith('.md') && name !== 'README.md') yield full;
  }
}

function checkFile(path) {
  const text = readFileSync(path, 'utf8');
  const lines = text.split('\n');
  const errors = [];
  const warnings = [];
  const push = (sev, msg) => (sev === 'error' ? errors : warnings).push(msg);

  // Gate 6: frontmatter status
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  const status = fm && fm[1].match(/^status:\s*(\S+)/m);
  if (!status) errors.push('Gate 6: missing frontmatter status');
  else if (!VALID_STATUS.has(status[1])) errors.push(`Gate 6: unknown status "${status[1]}"`);

  lines.forEach((raw, i) => {
    const line = raw;
    const n = i + 1;
    if (line.trim().startsWith('```')) return;
    const ok = id => line.includes(`gate-ok:${id}`);

    // Gate 1: stealth denylist
    for (const r of denyRules) {
      const re = new RegExp(r.pattern, r.flags || 'i');
      if (re.test(line) && !ok(r.id)) push(r.severity, `Gate 1 (${r.id}) line ${n}: ${r.why}`);
    }
    // Gate 2: AI slop
    for (const w of BANNED_VOCAB) {
      if (new RegExp(`\\b${w}\\b`, 'i').test(line) && !ok('banned-vocab'))
        errors.push(`Gate 2 line ${n}: banned vocabulary "${w}"`);
    }
    for (const re of BANNED_PATTERNS) {
      if (re.test(line) && !ok('banned-pattern')) errors.push(`Gate 2 line ${n}: banned pattern ${re}`);
    }
    for (const t of AI_TELL_PATTERNS) {
      if (t.re.test(line) && !ok(t.type)) push(t.severity, `Gate 2 (${t.type}) line ${n}: ${t.advice}`);
    }
    // Gate 3: cliches and engagement bait
    for (const c of CLICHE_PATTERNS) {
      if (c.re.test(line) && !ok(c.name)) push(c.severity, `Gate 3 (${c.name}) line ${n}`);
    }
    // Gate 4: craft smells
    for (const adv of CRUTCH_ADVERBS) {
      if (new RegExp(`\\b${adv}\\b`, 'i').test(line) && !ok('crutch-adverb'))
        warnings.push(`Gate 4 line ${n}: crutch adverb "${adv}"`);
    }
    if (line.split(/\s+/).length > 28 && !ok('run-on'))
      warnings.push(`Gate 4 line ${n}: run-on sentence (>28 words)`);
    if (/ {2}/.test(line) && !ok('double-space'))
      warnings.push(`Gate 4 line ${n}: double space`);
    // Gate 5: untraced biographical claim
    if (BIO_CLAIM_PATTERN.test(line) && !line.includes('[A]') && !ok('bio-claim'))
      warnings.push(`Gate 5 line ${n}: biographical claim without [A] trace to PERSONAL-TRUTH`);
  });

  return { errors, warnings };
}

if (!existsSync(target)) {
  console.log(`Nothing to verify: ${target} does not exist.`);
  process.exit(0);
}

if (pendingRules.length) {
  console.log(`COVERAGE WARNING: denylist slots unfilled: ${pendingRules.map(r => r.id).join(', ')}. The gate cannot block these yet.`);
}

const files = statSync(target).isDirectory() ? [...walk(target)] : [target];
let blocked = 0;
if (files.length === 0) console.log('No drafts to verify.');

for (const f of files) {
  const { errors, warnings } = checkFile(f);
  const label = relative(ROOT, f);
  if (errors.length) {
    blocked++;
    console.log(`BLOCKED ${label}`);
    errors.forEach(e => console.log(`  error: ${e}`));
    warnings.forEach(w => console.log(`  warn:  ${w}`));
  } else {
    console.log(`READY   ${label}${warnings.length ? ` (${warnings.length} warning${warnings.length > 1 ? 's' : ''})` : ''}`);
    warnings.forEach(w => console.log(`  warn:  ${w}`));
  }
}

console.log(`\n${files.length} draft(s): ${files.length - blocked} ready, ${blocked} blocked.`);
process.exit(blocked ? 1 : 0);
