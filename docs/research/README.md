# Research engines

Goal: surface what is worth his take this week, per topic pillar. Design
follows the 2026-10-14 recall audit on brrainy-gtm: keyword-only listening
misses the threads that matter, so every engine runs two lanes (targeted
phrases + a broad scan triaged against the topic).

## Lanes

Durable platform/creator/cadence research lives in
`docs/research/GTM-PLAYBOOK.md` (starter pass 2026-10-15); this file owns
method and lanes, the playbook owns findings.

| Lane | Script | Cadence |
|---|---|---|
| HN targeted + front page | `scripts/research/radar.mjs` | per run, default 7-day window |
| Reddit thin lane | `scripts/research/reddit.mjs` | per run, top of week, 3 subreddits per topic |
| Techmeme + arXiv + HN 30-day backfill | `scripts/research/weekly-scan.mjs` | weekly |
| Market snapshot (Nifty, US indices, chips, oil, gold) | `scripts/research/market-snapshot.mjs` | per brief + after each close |
| Product Hunt | not connected, reports "no data" until a token exists | - |
| X | off (no key, no spend) | - |
| YouTube | one-off test pending | - |

Topic vocabulary lives in `scripts/research/query-packs.json`, the single
source. New topic or new slang: edit that file, not the scripts.

## Daily brief (his ask, 2026-10-14; restructured same day)

One brief per day, in `docs/research/briefs/YYYY-MM-DD.md`, built in
sections by the morning runs (his 2026-10-14 steering: geopolitics 07:00,
India 07:30, UP + Shikohabad 08:00, startups/tech 09:00, content trends
10:00 IST, each once daily, not all day). Geopolitics scope
(his answers): all lenses (great-power rivalry, wars and military, chips /
energy / rare earths / supply chains, trade / currencies / debt, tech and AI
as statecraft), all regions, Indian domestic politics INCLUDED in research.
Staged public drafts stay on foreign-policy and economics angles only, never
Indian party politics, unless he asks.

Sources (his pick): wires and mainstream, think tanks and long analysis,
primary documents. Every claim carries a solidity flag: [confirmed] multiple
independent sources or a primary document, [reported] single credible source,
[developing] early or contested. Numbers come from market-snapshot.mjs or a
cited source, never invented.

Brief format (sections appended by each run):

```
# YYYY-MM-DD brief

## Geopolitics (07:00 run)
## India (07:30 run)
## UP + Shikohabad (08:00 run)
## Startups / tech (09:00 run)
## Content trends (10:00 run)
per item: what happened, why it matters, solidity flag, source link

## Markets
snapshot table + market-causation notes (16:00 India close, 02:30 US close)

## Watching
what could break next, with the tripwire to watch

## Post-worthy angles
staged as pending drafts (gate-clean)
```

Market-causation note format: what moved, how much (sourced), the causal
chain (sourced, not vibes), confidence high/medium/low, what would confirm or
kill the read. His example of the bar: chip stocks fell because the market
repriced OpenAI's revenue path, not "chips are down". No trading advice.

Alert thresholds (what counts as major inside a run): an index moving more
than 2% in a day, a watchlist name moving more than 7%, a war or military
escalation, new sanctions or export controls, a treaty or central-bank
surprise. The separate every-2-hours intraday check was retired 2026-10-14
(his steering: geopolitics once daily at 07:00, "not whole day"); anything
past these thresholds surfaces in the next morning run and still gets
flagged to the main agent.

## Known gaps

- Reddit blocks datacenter IPs (403 on every host and user agent, verified
  2026-10-14). The lane reports "no data (reddit ...)" until it gets official
  API credentials from him. Same finding as brrainy-gtm.
- Product Hunt needs an API token; the weekly scan reports "no data" until then.

## Rules

- A source that fails prints "no data (source)". Numbers are never simulated.
- Every factual claim carries a named source, primary document or wire
  first (law text, regulator, company statement, Reuters/AP/BBC). Commentary
  and explainers are [reported] at best, never [confirmed] alone.
- Never infer a policy's scope or exceptions. Check the primary text: if it
  names no exemption, write that no exemption is named. A separate deal or
  truce is not an exemption from a law unless the law or the deal says so.
- Exact figures (percent moves, counts, dates) come verbatim from the named
  source, never reconstructed, estimated or remembered.
- Date every event claim. A stale event stays only with its date attached.
- What cannot be verified against a source is marked [unverified] or
  dropped. Precision over completeness (his correction, 2026-10-14).
- `radar.mjs --write` appends to `TRENDS.md`; that file is the running digest.
- Engines surface, they do not decide. A trend becomes a draft only when it
  connects to a take in `docs/me/takes.md`.
