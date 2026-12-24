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
import { checkDraft } from './lib/gate-check.mjs';

const ROOT = process.cwd();
const target = process.argv[2] || 'content';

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
  const { errors, warnings } = checkDraft(readFileSync(f, 'utf8'), denyRules);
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
