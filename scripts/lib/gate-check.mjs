// The gate, as a function rather than a script.
//
// scripts/verify.mjs runs this over content/ on the command line, and the control room's
// drafts view runs the same function over the same files. One implementation, because a
// second copy of the rules that decide what may be published is exactly the parallel
// system this repo is not allowed to have.
//
// Pure: it takes the draft's text and the denylist rules, and returns what is wrong with
// it. Reading files and finding drafts stays with the caller.
import {
  BANNED_VOCAB, BANNED_PATTERNS, AI_TELL_PATTERNS,
  CLICHE_PATTERNS, CRUTCH_ADVERBS, BIO_CLAIM_PATTERN,
} from './gate-rules.mjs';

export const VALID_STATUS = new Set(['pending', 'approved', 'posted']);

export function checkDraft(text, denyRules) {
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

export function verdict({ errors, warnings }) {
  return errors.length ? 'blocked' : 'ready';
}
