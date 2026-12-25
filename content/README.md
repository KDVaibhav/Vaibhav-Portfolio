# Content pipeline

Drafts live here, one folder per platform: `x/`, `linkedin/`, `instagram/`,
`youtube/`, `threads/`, `facebook/`, `portfolio/`.

## Channel routing (his rulings 2026-10-19)

His definition of personal GTM (2026-10-19): brand building and showing his
image fully to EVERY audience - they should know who he is, what he does,
and the good things about him. Every channel serves that goal in its own
register, matched to the audience actually on it (his ask 2026-10-19:
"think of each channel from my inventory, what all I have").

Audience ICP: `../docs/me/audience.md` (core: early-stage founders/builders,
dual-track India + global; reach lanes: JEE-cleared, YC-startup path).

| Channel | Audience | Pillars | Formats | Cadence |
| --- | --- | --- | --- | --- |
| x | Global tech/startup/builder crowd | GTM/distribution takes, AI engineering, engineering lessons, physics/geopolitics threads | single posts, threads, metric stories | 4-5/week |
| linkedin | Professional network, recruiters, IIT/WareIQ circle, graduating students | career milestones, longer engineering lessons, physics-to-backend story, YC-path posts | long posts, doc carousels | 1-2/week |
| instagram | Friends and colleagues (his correction 2026-10-19); JEE students (his reach call 2026-10-19) | personal: trips, parties, dance/singing/sports moments; tech carousels (pattern 9); JEE-season reach plays | photos, reels, carousels | 1-2 posts/week + stories ad hoc |
| threads | IG/X bleed | lighter versions of the X takes, casual observations | short text | 1-2/week |
| facebook | Family and community (Shikohabad circle) | brand building in plain words: who he is, what he does (WareIQ work, learning, interests), milestones, values, trips, occasions | photo posts, plain-language updates, festival wishes | 2-4/month |
| youtube | Discovery, long-form; JEE students (his reach call 2026-10-19) | physics and tech/AI explainers (scripts only for now); JEE-season reach plays | video scripts | monthly, once started |
| portfolio | Recruiters, collaborators, anyone searching his name | essays, projects, canonical CV | pages/essays, manual publish | as pieces land |

Off-limits everywhere: brrainy/EquiBrik names, hints, internal facts and
metrics (denylist.json, confirmed for family content 2026-10-19 choice A).
WareIQ may be named (his decision 2A). No current-location in public content.

His answers, 2026-10-19 MCQ: 1A Instagram carries tech carousels AND
personal trips/parties together. 2B Facebook is manual - he posts himself
(Postiz reaches Pages/groups only, and family content belongs on his
personal profile). 3A dance/singing clips are fine as IG reels when he
shares them. 4AB YouTube gets both physics and tech/AI explainers. 5A he
shares photos/clips from trips/parties and drafts get staged from them.
6B takes grow by proposal: draft takes come out of his briefs and he
approves or rejects each. Later same day he settled geography as
DUAL-TRACK: both India (home, pride, community, trust) and global
(connections for when his startup takes off). Slots tuned so IST evenings
hit US morning; LinkedIn slot 09:30 -> 18:00 IST. See ../docs/me/audience.md.

### Inventory that already exists (in this repo)

- Approved bio and achievements: IIT KGP Integrated MSc Physics 2020-2025,
  WareIQ (YC S20) backend with metrics, Deepgrid internship, Doubtnut,
  taught 100+ students at IIT KGP (docs/me/bio.md, achievements.md).
- Opinion bank: distribution/GTM bottleneck; AI preference-following
  (docs/me/takes.md) - the seed for X/LinkedIn/Threads.
- The hold-time engineering story, staged as X post + pattern-9 IG carousel.
- Daily research briefs as raw material for tech/geopolitics takes.
- His interest pillars (PERSONAL-TRUTH): tech/AI ~65%, geopolitics,
  spirituality/philosophy, physics, health, startups.
- Life: hobbies dancing, singing, sports; constant travel between Kolkata,
  Gurgaon, Delhi NCR, Bangalore; upcoming Bangalore trip (dates to follow
  the live travel plan) and Puri-Mayapur (Dec) trip; hometown Shikohabad
  near Agra.

### Interest lanes per channel (his ask 2026-10-19: "spiritual, IIT stories, Geopolitics etc etc")

- Geopolitics -> X threads (main lane; every claim carries a named
  wire/primary source, per brief conventions), occasional LinkedIn piece
  when a story touches business/supply chains. Raw material: the daily
  07:00 geopolitics brief.
- Spirituality/philosophy -> Instagram captions and reflective posts
  (personal register), Facebook family posts (values, occasions - the
  Puri-Mayapur December trip is the natural first story), occasional
  LinkedIn reflection tied to work/learning. Never preachy; his own
  practice and questions.
- IIT KGP stories -> LinkedIn (milestones, nostalgia, the physics-to-backend
  arc; the network rewards these), Instagram throwbacks for friends,
  portfolio essays for the long versions. Source material exists in
  achievements.md (Integrated MSc 2020-2025, teaching 100+ students);
  specific stories need his telling - they are not in the repo yet.
- Physics -> YouTube explainers (4AB) and X threads; the IIT KGP physics
  degree makes this a credible lane, not a hobby claim.
- AI engineering (added 2026-10-19, his steering) -> X/LinkedIn/YouTube as
  core topics: unnamed generic lessons from his daily AI-native work. The
  stealth rule is unchanged - no brrainy/EquiBrik names, hints, internals
  or metrics; WareIQ may be named. A second approved source: generic
  engineering lessons from building the AI/automation GTM system itself,
  same anonymity rules.

### Gaps only he can supply

- Trip/party photos and clips, dance/singing clips for IG reels - drafts
  need raw media from him; nothing personal can be staged without it.
- Plain-words milestone descriptions for Facebook (family register).
- YouTube: no handle given yet, no videos - the biggest production gap.
- Facebook: manual (2B resolved) - but he needs to actually make the posts;
  drafts can only be staged from material he shares.
- More takes: the opinion bank has two entries; X cadence needs more of his
  positions on record.

## Status flow

`pending` -> `approved` -> `queued` -> `posted`

- Instinct writes only `pending`. It never sets `approved`, never posts, and
  has no account access (his decision 2B, 2026-10-14).
- He reviews, edits, sets `approved`. From 2026-10-19 (his choice-A ruling):
  `scripts/publish/postiz-push.mjs --publish` on his machine pushes approved
  drafts to his local Postiz as SCHEDULED posts (never "now") and marks them
  `queued`; he approves each in the Postiz UI before it can fire;
  `scripts/publish/postiz-status-sync.mjs --write` marks them `posted` with
  the live link. See `infra/postiz/README.md`.

## Frontmatter

```
---
status: pending
platform: x
topic: tech-ai-startups        # a topic from scripts/research/query-packs.json
created: 2026-10-14
---
```

## The gate

`node scripts/verify.mjs` must report a draft READY before it goes to him:
stealth denylist, AI slop, cliches, craft smells, biographical-claim tracing.
Escape hatch for quoting someone: `gate-ok:<rule-id>` on that line.

## Per-platform interpretation

One idea, rewritten natively per platform. X: sharp and short. LinkedIn:
longer narrative. Instagram: caption plus visual note. YouTube: script or
community post. No blind cross-posting.
