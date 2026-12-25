# SCHEDULES

Every standing schedule for this repo, one canonical list (his ask,
2026-10-14). Same convention as brrainy-gtm's SCHEDULES.md. All times IST.
Every run reports to the main agent whether or not it found anything (his
rule). The active wakes match this list. Threshold 0 min means the wake is due at the stated minute; research completion still follows source verification. Timing descriptions reconciled 2026-10-15 after the missed close run.

## Standing (restructured per his steering 2026-10-14, confirmed same day)

| Schedule | Time (IST) | What it does | Reports |
|---|---|---|---|
| Geopolitics brief | daily 07:00 (threshold 0 min) | Global geopolitics across all 5 lenses, wires/think-tanks/primary sources, solidity flags; writes the geopolitics section of the day's brief; 1 pending draft if post-worthy | Highlights, drafts staged |
| India brief | daily 07:30 (threshold 0 min) | Major national shifts + internal geopolitics (policy, economy, federal moves); research-only on domestic politics, economics/foreign-policy angles may be drafted | Highlights |
| UP + Shikohabad brief | daily 08:00 (threshold 0 min) | UP news (policy, economy, infrastructure) plus Shikohabad/Agra-region updates (his hometown area); location kept out of public drafts | Highlights |
| Startups/tech brief | daily 09:00 (threshold 0 min) | Anchor pillar: 1-day radar + web research incl. Indian startup ecosystem; 1-2 pending drafts, gate-clean | Highlights, drafts staged |
| Content-trends scan | daily 10:00 (threshold 0 min) | Viral formats only (his steer 2026-10-21): which reels/posts went viral in his lanes (tech/AI/startups first, plus geopolitics, physics, JEE/IIT-career, spirituality) across Instagram, X, LinkedIn, YouTube Shorts, Threads over ~7-14 days: named examples with links, metrics as observed with date, hook patterns named and explained with a fit verdict for his lanes, top-3 to adapt. NO creator-economy/platform/monetization news (corrected 2026-10-30). Public web research only, never his accounts; 1 pending draft if it fits his voice | Highlights |
| India close note | Mon-Fri 16:00 (threshold 0 min) | Nifty/Sensex close, day's drivers, market-causation note appended to the day's brief | Closing levels + causal read |
| US close note | Tue-Sat 02:45 (threshold 0 min) | S&P/Nasdaq/Dow + chip names + oil/gold close, causal drivers, note appended to the day's brief | Closing levels + causal read |
| Networking events watch | Mon + Thu 11:00 (threshold 10 min) | Flagship-scale India events for in-person networking (his ask 2026-10-30): Delhi NCR first, big events with eminent-CEO workshops/seminars, networking formats and a strong exhibition; rolling watchlist in docs/research/events-watchlist.md + changes in the day's brief; requirements in schedules/networking-events.md; research only, never registers or pays | New/changed events, deadlines |
| Daily repo reconcile | daily 07:45 (threshold 15 min) | PRs open/merged, branches with commits but no open PR (opens one), stale or conflicting PRs; requirements in schedules/repo-reconcile.md | PR links, or all quiet |
| QuackQuack likes + openers | daily 07:00-02:00 every 30 min (threshold 15 min) | Likes 20-30 profiles a run by his rules, sends openers itself (target 50/day, any city), extra runs every 10 min inside 12:00-15:00 and 20:00-24:00, logs to docs/me/; requirements in schedules/quackquack.md | End-of-day summary at 23:00 only, no per-run reports |
| IG viral radar | daily 05:30, 10:30, 15:30, 20:30 (threshold 15 min) | Viral reels/posts across India/US/EU via the spare IG account, read-only; requirements in schedules/ig-viral-radar.md | New findings |

## Life admin

Not GTM work, but standing lanes all the same, so they sit in the same index as everything else. Both are read-only on the world: no booking, no payment, no calendar change without his word.

| Schedule | Time (IST) | What it does | Reports |
|---|---|---|---|
| Calendar day plan | daily 08:30 (threshold 0 min) | The day's plan from his calendar; read-only, no event created or moved; requirements in schedules/calendar-day-plan.md | The plan, in chat |
| PNR status check | daily ~06:50 (threshold 0 min) | Status of each booked train, read-only; no agent and no wake exist, so it is listed as ORPHAN until he says whether he wants it back; requirements in schedules/pnr-status-check.md | One line per booked train, or that there is none |

Active, not a lane of this repo: the run ledger watchdog, daily 10:30 IST on its own Instinct wake (created 20 Dec), spec in [schedules/run-ledger-watchdog](schedules/run-ledger-watchdog.md). One run checks both GTM repos. It writes its ledger entry, its health file and its report in brrainy-gtm, so it is deliberately not a row in the table above: a row here would make this repo's ledger report it MISSED every morning, the duplicate-id failure `ops/extra-lanes.json` records in the other repo.

Notes:
- No separate weekly digest schedule (his 2026-10-14 3:07 PM rule): each
  morning run adds a "Week in review" part to its section on Sundays, so the
  Sunday brief doubles as the weekly overview. The Sunday 09:00 run also
  runs weekly-scan.mjs + 7-day radar --write to keep `TRENDS.md` current.
- The five morning runs build one brief file per day in sections
  (`docs/research/briefs/YYYY-MM-DD.md`); the market close notes append to
  the same file. Format lives in `docs/research/README.md`.
- The US close wake is set 02:45 IST (owner moved it from 02:30 on 2026-11-19). During US daylight time the close is
  01:30 IST, so the note lands about an hour after close; after the November
  clock change it lands at close + threshold. No retiming needed.
- Reddit stays out of every run until official API credentials exist; the
  scripts report "no data" instead of failing silently.
- Publishing (added 2026-10-19; his rulings: choice-A approve-in-Postiz,
  manual command, no poller): he runs
  `node scripts/publish/postiz-push.mjs --publish` on his Mac to queue
  approved drafts into his local Postiz as scheduled posts, approves each in
  the Postiz UI, and runs `postiz-status-sync.mjs --write` to mark them
  posted. No wake on the Instinct side - the sandbox cannot reach localhost
  Postiz. Channel routing: content/README.md.
- Draft rules on every run: status pending only, `node scripts/verify.mjs`
  must pass clean, foreign-policy/economics angles only (no Indian party
  politics unless he asks), no brrainy/EquiBrik hints, no location in public
  drafts, Instinct never posts.

## Retired (his steering 2026-10-14: "geopolitics at 7:00 IST only, not whole day")

| Schedule | Was | Why retired |
|---|---|---|
| Morning brief 08:00 daily | Combined geopolitics + markets brief with drafts | Replaced by the five split morning runs (07:00-10:00) |
| Major-event check every 120 min | Trigger-gated intraday alert (war, sanctions, index >2%, chip >7%) | His "not whole day" steering, confirmed 3:07 PM ("Yes remove it"); thresholds remain as the in-run definition of "major". Reversible on his word. |
| Weekly trend digest Sun 09:00/10:30 | Standalone weekly digest + 3-5 draft batch | His 3:07 PM rule: weekly overview rides the daily runs' Sunday editions instead of a separate schedule |


## Owner

Instinct (the personal-GTM task agent), on branch `instinct` only. He merges
PRs. Wake IDs live with the agent; this file is the human-readable SSOT.
