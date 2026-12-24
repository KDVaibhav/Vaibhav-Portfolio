# agents/

This folder is the working guide for the AI agents that do research and drafting for this repo. Humans can read it too. Each file is short and uses plain words.

## What the agents do

- They write the daily research briefs in `docs/research/briefs/` (one file per day, one section per run).
- They stage content drafts in `content/` with `status: pending`. A draft is never posted by an agent. The owner posts it himself.
- They report every run to the main agent, even when nothing new was found.

## Layout

| Path | What it covers |
|---|---|
| `README.md` | This overview. |
| `rules/git-rules.md` | How to use git here: sync main first, merge not rebase, instinct branch only, no new branches, how to report. |
| `rules/personal-repo-rules.md` | Content rules: never publish, no invented numbers, restricted names, sourcing labels, jargon in plain words. |
| `rules/run-ledger.md` | Write one ledger entry per run; the morning check lists lanes that did not run or did not report. |
| `rules/reel-style-rules.md` | Video rules: no push-in or Ken Burns zoom on stills, no plain slideshow reels, no new reels until the owner says what he wants. |
| `rules/sheets.md` | Spreadsheet rules: how a sheet is built and how it looks, and the vendored xlsx skill it routes to. |

One topic per file under `rules/`, with kebab-case names (lowercase words joined by dashes). Add a new rule file for a new topic and list it in the table above.

Skills that an agent reads before doing its work, one folder per skill:

- [skills/xlsx/SKILL.md](skills/xlsx/SKILL.md): the vendored Anthropic spreadsheet skill (formulas, number formats, the recalculation gate). Read it before a spreadsheet job; [rules/sheets.md](rules/sheets.md) says where it is overridden.

## Read before every run

1. `rules/git-rules.md`
2. `rules/personal-repo-rules.md`
3. `rules/reel-style-rules.md` (when making video)
4. `SCHEDULES.md` and `docs/research/README.md` for the run you are doing.
- [rules/scoring-and-lessons.md](rules/scoring-and-lessons.md): lane targets, scores, lessons read first.

## What a rule governs

A rule governs the files and directories it says how to produce or maintain, and it lists them on one `Governs:` line under the header:

    Governs: ops/runs/, SCHEDULES.md

That line is the whole list. A path a rule mentions in its prose is context, not an artifact: `docs/me/denylist.json` and `docs/me/takes.md` are lists the rules read, and their age says nothing about whether anyone followed a rule. A rule that governs no file in this repo says `Governs: none`, and the sweep prints it as governing no tracked path. The sweep takes each rule's artifacts from `Governs:` and from nowhere else, so a rule that forgets the line stops being covered visibly rather than by accident.

## Changing a rule

Editing the text is the smallest part of a rule change. Four steps, in the same PR:

1. Bump `Version:` in the file. Set `Applies from:` to the date this version takes effect (today, unless it starts later) when the version changes what the rule asks for. A version that changes only how the file is read, not what it asks for, leaves `Applies from:` alone and says why on the `Rule history:` line: moving the date would flag every artifact the rule governs as stale over a change nobody has to act on. A new rule file starts at `Version: 1`.
2. Run `node scripts/ops/drift.mjs artifacts`. It lists every artifact whose last commit is older than the rule that governs it, and its `covered:` line says exactly what it looked at.
3. Add by hand what the sweep cannot see: a Google Sheet, a document no rule names, work that lives outside the repo.
4. Put that list in the findings register, one finding per item (`node scripts/ops/findings.mjs add --title "..." --source <rule file>`), and either work it in the same PR or say in the PR body which items stay open and who owns them.

A rule change with no list is not finished. The daily repo reconcile runs the same sweep and reports every flag, so an open item keeps showing up until it is fixed.
