# Calendar daily plan

Dedicated requirements file for the calendar daily plan. Index row: [SCHEDULES](../SCHEDULES.md).

## Owner requirement

A life-admin lane, not a GTM one: the daily plan he reads in the morning. It has been running as the task agent `calendar day manager` at 08:30 daily, and until 2026-12-19 it had no row in `SCHEDULES.md`, so the run ledger could not see it at all: it had no lane id, no owner line and no place in any health check, and it went two runs with no entry.

This file exists so the lane has the three things every other lane has. Requirements beyond that are the lane's own; nothing here restates them from memory.

## Cadence

Daily 08:30 IST.

- Output path: none - the plan is a chat report; nothing is written to the repo
- Owner: calendar day manager
- Slots: 08:30

## Boundaries

- The calendar is read, not changed: no event created, moved or cancelled without his word on that event.
- A run with nothing to plan still reports, in one line (his standing rule: every run reports, including quiet ones).
