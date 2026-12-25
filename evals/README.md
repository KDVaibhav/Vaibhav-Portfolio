# Evals, gates and test cases

What each piece does, in plain words.

- Gate (pass/fail before output): `node scripts/verify.mjs` for content drafts, `node scripts/evals/check-openers.mjs` for dating openers, `node scripts/evals/check-briefs.mjs` for research brief sections.
- Repo gates for the other output types: `node scripts/evals/check-all.mjs` (networking events tracker, reel and video notes, UP/local section, market close sections, excluded sources, achievements/bio claims, publish config, draft metadata, company names in published outputs, doc links, script syntax; plus a TRENDS evidence-rate metric).
- Test cases (known good and known bad): `node --test scripts/verify.test.mjs scripts/evals/*.test.mjs`. Fixtures are in `evals/fixtures/`. A gate change must keep the known-good cases passing and the known-bad cases failing.
- Eval (scores tracked over time): `node scripts/evals/run-evals.mjs` runs everything and appends one dated line to `evals/results.jsonl`. `--trend` prints recent lines. Compare a line before and after a change to see if it helped.
- Outcomes: `evals/opener-outcomes.csv` is filled by hand (sent, replied yes or no). The reply rate is only meaningful once there are rows; `node scripts/evals/opener-outcomes.mjs` prints counts and says "no data" when empty.

Limits: the checks test form (length, tags, sources, banned words), not whether a line is good. Whether a reply came back is the real score for openers. Older briefs (before Nov 25) use a different layout, so they fail some section checks; this is expected and not counted.

## Coverage (what is and is not checked)

Checked by a gate and tests: content drafts (all platforms), dating openers, research brief sections, events tracker, reel notes, UP/local section, market close sections, excluded sources, achievements ledger, publish config, draft metadata, company-name leak in published outputs, doc links, script syntax.

Not checked: whether facts in briefs are true or sources say what we claim; whether a take matches takes.md; opinion quality; the research and publish scripts' behaviour (only that they parse); dashboard build and render; dating-profiles.md and dating-quackquack.md contents; strategy docs; JEE lane frequency; PERSONAL-TRUTH claims inside drafts beyond the [A] tag warning; US close section (none filed yet for the current day when the log line was written); wake schedules themselves.

- More gates (post engagement, dashboard smoke, dating log checks, and others): see `evals/MORE-GATES.md`. They run with `node scripts/evals/run-evals.mjs` and are logged under `more`.

## Blocking check (added 2026-12-04)
`node scripts/evals/run-evals.mjs --ci` runs every check without logging and exits 1 when any check fails more than `evals/baseline.json` allows. `--write-baseline` records today's failures as the known baseline; only the owner asks for that. Lower the numbers after a real fix. The log takes one line per UTC day unless `--force-log`.
