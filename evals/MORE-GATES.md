# More gates (second set)

Run: `node scripts/evals/check-more.mjs` (add `--warn` to see warnings). Rules: `scripts/evals/more-rules.mjs`. Tests (known good and bad): `scripts/evals/more-rules.test.mjs`. `run-evals.mjs` runs it and logs the pass counts under `more` in `evals/results.jsonl`.

| Gate | What it checks | Source of the rule |
|---|---|---|
| dlog-rows | Each profile line: valid state, numeric batch, no duplicate, no liked-while-Married, age outside 21-25 or divorced/widowed/single parent must carry a FLAG | dating-quackquack.md rules |
| dlog-header | Counts in the profile log header line match the list | the header itself |
| dlog-batches | Batch table: 6 columns, numbers in sequence, dates in order, liked not above seen, names listed not above the count | the table format |
| dlog-batchref | Batch numbers used in the profile log exist in the batch table | cross-reference |
| dlog-staged | A profile marked "opener staged" has a section in dating-openers.md | cross-reference |
| strategy | STRATEGY.md keeps Positioning, Identity, Platforms, 90-day goal, Pipeline, the "changes need his OK" line and the no-publishing rule; status flow words match content/README.md | STRATEGY.md |
| worklog | WORKLOG.md entries dated, newest first, none in the future, no undated bullets | WORKLOG.md header |
| weekly | From Nov 15, every Sunday's five morning sections has a "Week in review" | SCHEDULES.md notes |
| schedules | SCHEDULES.md table: time in a known form with a threshold, no two schedules in the same minute on a shared day, Reports filled, referenced files exist, no name both standing and retired | SCHEDULES.md |
| sourcing | Briefs from Nov 27: [confirmed]/[reported] tag names its source, no link shorteners, no URL listed twice in a Sources list, heading date equals file date. Bare homepage URLs are a warning only. | brief conventions |
| engagement | `evals/post-engagement.csv`: exact header, whole numbers, real post file, platform = a content folder, source him/platform-screen/postiz, as-of date. Empty cell = not measured. | STRATEGY.md 90-day goal (replies and real conversations) |
| traced | Every control-room route that reads from disk is in lib/gtm/files.ts TRACED, next.config.mjs ships each path into the function, and each traced route has a page | next.config.mjs + lib/gtm/files.ts |

Other pieces
- `node scripts/evals/post-engagement.mjs`: validates the engagement CSV and prints totals. Empty today, so it prints "No engagement recorded yet" and no rate. Numbers come only from him, a platform screen or Postiz.
- The smoke check (real `npm ci` + `next build` in a temp copy, slow and network-bound, so never in `run-evals.mjs`) was deleted with the old `ui/web` tree. Its coverage went nowhere: nothing in this repo builds the app today, and every commit since the move says compilation is unverified. Restoring it against this root is a named follow-on, not a gap anyone should assume is covered. `evals/smoke-results.jsonl` is the old log, kept as history.
- Five script paths named in older docs (`scripts/marketing/lib/lanes.mjs`, `scripts/marketing/postiz.sh`, `scripts/marketing/render-reel.mjs`, `scripts/publish/publish.config.js`, `scripts/research/query-packs.js`) were already absent in the GTM repo before the move. Not created here.

Not gated, on purpose
- Whether a brief claim is true or the cited page says what we claim: needs a person or a live source check.
- Whether STRATEGY.md is a good strategy, or WORKLOG entries are accurate.
- Live wake schedules (only the written table is checked; the scheduler is not visible from the repo).
- JEE posting frequency: covered by the other agent's spacing metric in check-all.mjs.
- Dashboard render quality (the build passing does not mean the page looks right).
- Whether a liked profile is a good match: his judgment.
