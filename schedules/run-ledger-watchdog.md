# Run ledger watchdog

Dedicated requirements file. Index entry: [SCHEDULES](../SCHEDULES.md). Running daily at 10:30 IST on its own Instinct wake since 20 Dec 2026; this file is the spec it works to.

## Owner requirement

Owner approval 2026-12-04 on WhatsApp: build the run ledger for this repo.

## Cadence

Daily at 10:30 IST (15 minute window), after the morning lanes and before the 10:45 evals. Every run reports to the main agent, including "all lanes logged". One run covers both GTM repos and writes its health file in brrainy-gtm, so this repo's ledger carries no row for it and does not report it missed.

## What it does

1. Sync `main` into `instinct` and fetch `origin/instinct` (see [agents/rules/git-rules.md](../agents/rules/git-rules.md)), in this repo.
2. Run `node scripts/ops/ledger.mjs check --days 2` in this repo. Today counts only lanes already past their time plus 30 minutes. Yesterday counts in full.
3. Report MISSED, UNREPORTED and FAILED lines , and any lane listed as untimed.
4. Run `node scripts/ops/findings.mjs check` and add its NO OWNER and STALE lines to the report.
5. Do not re-run a missed lane. Report it. The main agent decides.

## Never

Never edit another agent's ledger entry. Never write an entry on behalf of a lane that did not run. Never push to `main`. Never merge.
