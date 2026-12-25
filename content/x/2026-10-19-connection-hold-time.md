---
status: pending
platform: x
topic: tech-ai-startups
created: 2026-10-19
source: docs/me/achievements.md (2026-10-19 entry, his ruling: option A, unnamed lesson)
---
40 connections, each held for 1 second: the whole system gets 40 operations per second. One multiplication explains most "slow" backends.

Here it is in full. Postgres spawns a process per connection, so pools stay small. Say a pool is 50 and other roles hold 10. Every request, every user, every background job now shares 40 connections.

Hold each connection for 10 milliseconds instead of 1 second and the same pool does 4,000 operations per second. Same hardware. Same queries. Nothing changed except how long each transaction keeps its connection.

Now the part worth stealing: how do you know this is your problem?

Measure hold time, not query time. Log the gap between acquiring a connection and releasing it. If the queries take 5ms but the hold time is 1 second, the transaction is doing something else - calling an API, reading a file, waiting on another service - while sitting on the scarcest resource in the system.

The tell in production: jobs look slow, but the one step that calls nothing external finishes in milliseconds. The jobs were never slow. They were parked.

The fix is boring. Do the slow work first, open the transaction last, touch the database only for what needs atomicity. Compute outside, commit inside.

Measure the hold. Then shorten it. That is most of "performance work."
