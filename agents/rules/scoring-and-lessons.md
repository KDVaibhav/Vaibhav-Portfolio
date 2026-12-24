# Scoring and lessons (added 2026-12-04)

Version: 2
Applies from: 2026-12-04
Governs: ops/scores/, ops/targets.json, ops/lane-graph.json, .githooks/pre-push

Rule history: 2026-12-21 version 2 added the Governs line, so the sweep reads what this rule governs from one place instead of from the paths its prose happens to name. Nothing this rule asks for changed, so the date it applies from does not move.

Every scored lane has a stated target in `ops/targets.json`. The score comes from files and git, never from an agent's opinion.

1. First step of a run: `node scripts/ops/lessons.mjs read --lane <lane>`. Read it before anything else.
2. Last step before reporting: `node scripts/ops/score.mjs run --lane <lane>`. It writes `ops/scores/<lane>/<date>.json` and exits 1 on a floor breach. A floor breach is reported in the run's report and added to the findings register. It is never a quiet pass, and the run is not "done".
3. When a run fails, was rejected, or the owner corrects it, add a lesson: `node scripts/ops/lessons.mjs add --lane <lane> --failure F --cause C --next N --evidence E`. All four parts are required. `--by owner` is for the owner's own corrections, quoted with the date.
4. Agent-written lessons expire after 14 days and each lane keeps at most 12. Owner corrections do not expire.
5. A lesson never changes a rule. Rule changes go through a PR the owner merges. Changing a target in `ops/targets.json` is also a PR.
6. Scores are deterministic first. If a lane later gets an LLM judge, it only adds a second, separate field and never overrides the deterministic floor.

This does not change the owner's rule that every run reports to chat, including quiet ones. The report states the score and any floor breach.

## Drift, graph and hook
- `node scripts/ops/drift.mjs check` flags a floor breach at once, and a downward trend only after 8 scored runs (last 4 against the 4 before, worse by more than 10 percent, or 3 worsening runs in a row). `--file-findings` adds each flag to the findings register once.
- `node scripts/ops/graph.mjs build` writes `ops/lane-graph.json`; `check` fails past 25 lanes or 6 mentions out of one lane, or when the file is stale.
- `node scripts/ops/install-hooks.mjs` installs `.githooks/pre-push`: `run-evals.mjs --ci` and the graph check must pass or the push is blocked. It works only in clones where it is installed. There is no CI.
- `node scripts/ops/drift.mjs artifacts` runs the rule-version sweep from the same script: it reports every artifact a rule names whose last commit is older than that rule. See agents/README.md, Changing a rule.
