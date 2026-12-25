# Daily repo reconcile

Dedicated requirements file for the daily repo reconcile. Index row and cadence: [SCHEDULES](../SCHEDULES.md).

## Owner requirement

His ask, WhatsApp 2026-11-25 20:33 IST ("Yes", answering the offer of a daily run). Covers this repo and his other GTM repo.

## Cadence

Daily 07:45 IST (15 minute window). Every run reports to the main agent, including "all quiet".

## What it checks

1. List open and recently merged or closed PRs.
2. List every branch with commits ahead of `main`. Flag any with no open PR.
3. If `instinct` has commits and no open PR: sync latest `main` into it, check the full diff against `main`, then open a PR with a body that matches the whole diff. Follow [agents/rules/git-rules.md](../agents/rules/git-rules.md).
4. Note stale PRs and PRs with merge conflicts. Resolve conflicts on `instinct` to `main` PRs by merging `main` in.
5. Schedule drift check (added 2026-12-09 at his direction via the main agent): compare `SCHEDULES.md` and the files in `schedules/` against the live schedules recorded in Instinct memory and the agents' actual cadence (recent reports, run times, output formats, gates). Flag any standing job that runs but is not listed, any listed job that no longer runs, and any file whose stated cadence, output or rules lag real behavior. Drift is reported, and the fix follows this repo's normal rules (instinct branch, PR).
6. Rule-version sweep (added 2026-12-21): run `node scripts/ops/drift.mjs artifacts`. It reports every artifact a rule names whose last commit is older than that rule's `Applies from` date, and prints the `covered:` line listing what it checked and the line stating what it does not cover. Report each flag with the rule that governs it. Do not file findings here: the rule author files them when the rule changes ([agents/README.md](../agents/README.md), Changing a rule).
7. Rule drift (added 2026-12-25): read the messages he sent since the last run, and flag every standing rule he stated that is not in the private rules register (his File, held by the main agent) or not in `AGENTS.md`. Report the rule, the date he said it and his words, and name which of the two it is missing from. Do not edit `AGENTS.md` from this lane: report it, and the fix follows the normal rules. This is the only check that catches a rule he stated in chat; the sweep in 6 does not cover `AGENTS.md`, because no rule in `agents/rules/` names it.

## Never

Never merge a PR. Never push to `main`. Never create new branches. Never rebase or force-push.

## Report

PR links (open, newly opened, stale), the `main` commit synced to, and "all quiet" when nothing needs action.
