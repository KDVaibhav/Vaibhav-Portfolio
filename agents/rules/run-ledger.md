# Run ledger

Version: 2
Applies from: 2026-12-04
Governs: ops/runs/, SCHEDULES.md, ops/extra-lanes.json, schedules/run-ledger-watchdog.md

Rule history: 2026-12-21 version 2 added the Governs line, so the sweep reads what this rule governs from one place instead of from the paths its prose happens to name. Nothing this rule asks for changed, so the date it applies from does not move.

Applies to every agent that runs a lane from `SCHEDULES.md`. Owner approval: 2026-12-04.

The ledger answers one question: did every lane that was due actually run, and did it report? Until now nothing recorded that, so a lane that never fired looked the same as a quiet one.

## What to do at the end of every run

Write one ledger entry, then commit it with the rest of your output (same commit, same push to `instinct`):

```
node scripts/ops/ledger.mjs log --lane <lane-id> --outcome ok|quiet|findings|failed|skipped --findings <count> --reported yes|no --ref "<report or PR link>" --agent "<your agent name>"
```

- `<lane-id>` is the lane's slug. Run `node scripts/ops/ledger.mjs lanes` to list them. The list is read from `SCHEDULES.md`, plus `ops/extra-lanes.json` for lanes that are not rows there.
- `quiet` is a run that found nothing. It still gets an entry, and it still reports to the main agent (the owner's rule: every run reports).
- `failed` means the run could not finish (login wall, source down, crash). Put the cause in `--ref`.
- `--reported no` is honest when you could not report. Never write `yes` before the report went out.
- Hourly lanes (production error watch) write one entry per day at the end of the last run of the day, not one per hour.
- One file per run lands in `ops/runs/<date>/`. Do not edit or delete other entries.

## The morning check

`node scripts/ops/ledger.mjs check --days 2` lists lanes that were due and have no entry (MISSED), ran and did not report (UNREPORTED), or failed (FAILED). Exit 1 means at least one problem. Spec: [schedules/run-ledger-watchdog.md](../../schedules/run-ledger-watchdog.md).

## Limits

An entry is the agent saying what it did. It proves the lane ran only as far as the agent is honest, and a lane that never starts writes nothing, which is exactly what MISSED shows. The check does not know about lanes missing from both `SCHEDULES.md` and `ops/extra-lanes.json`.
