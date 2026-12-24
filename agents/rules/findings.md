# Findings register

Version: 2
Applies from: 2026-12-04
Governs: ops/findings/

Rule history: 2026-12-21 version 2 added the Governs line, so the sweep reads what this rule governs from one place instead of from the paths its prose happens to name. Nothing this rule asks for changed, so the date it applies from does not move.

Every problem that repeats gets one id (F-001...) in `ops/findings/`, one JSON file per finding so agents never edit the same file.

- Add: `node scripts/ops/findings.mjs add --title T --source S`
- Seen again: `... seen --id F-001`. Adds one to the repeat count.
- Owner and state: `... set --id F-001 --owner NAME --state acked|fixed|wontfix`. A finding cannot leave `new` without a named owner.
- Check: `... check`. Lists unowned and stale findings.

In reports, cite the F-id and the repeat count.

This register does not change the owner's rule that every run reports to chat, including quiet ones.
