# PNR status check

Dedicated requirements file for the PNR status check. Index row: [SCHEDULES](../SCHEDULES.md).

## Owner requirement

A life-admin lane, added after he asked "are you tracking all" (2026-10-21): the status of the trains he has actually booked, read-only. It had no row in `SCHEDULES.md` and no live agent on 2026-12-19, so nothing could report it as stopped. It is listed as ORPHAN until he says whether he wants it back: the trains it was built for are gone (the Bangalore trains were dropped, the Puri ticket was cancelled and the trip postponed on 2026-12-08), so there is currently no booked train to track.

## Cadence

Daily, around 06:50 IST, read-only.

- Output path: none - one line per booked train in chat, or a line saying there is none
- Owner: ORPHAN - report PNR and coach/seat status for each booked train each morning, read-only, so a cancelled or rescheduled train is known before the day starts
- Slots: 06:50

## Boundaries

- Read-only: never books, cancels, or changes a ticket, and never pays.
- When there is no booked train, say so in one line instead of running.
