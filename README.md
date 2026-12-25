# Vaibhav-Portfolio

Two things in one repo: the site you can open, and the system that decides what goes on it.

- **The public site** is the portfolio: the landing page and the timeline, in `app/(public)/`.
- **The control room** is behind GitHub sign-in at `/gtm`: the agent floor, the board, and the tasks waiting on him, in `app/(private)/`.
- **The personal-brand system** is the rest: his approved facts, the research engines, the draft queue, the gates that check a draft before he sees it, and the schedules that run it all.

This file used to be the create-next-app template. It is now the front door.

## Read this before writing anything public

Two hard rules, both enforced by scripts that fail rather than warn.

1. **Stealth.** The restricted company and product names never appear in personal content. The blocked strings live in [`docs/me/denylist.json`](docs/me/denylist.json); the gate fails any draft that trips them. His review is the backstop, not the first line. His employer may be named; that was his decision on 2026-10-14.
2. **Truth.** Every factual claim about him traces to [`docs/me/PERSONAL-TRUTH.md`](docs/me/PERSONAL-TRUTH.md) (graded `[A]`) or it is cut. Missing data is reported as "no data", never simulated.

A third rule applies to the site itself: a page is public only if it is listed in `lib/public-routes.ts`. The middleware denies by default, and `scripts/check-public-boundary.mjs` fails the build when the list and `app/(public)` disagree.

## Layout

| Path | What |
|---|---|
| `app/(public)/` | The portfolio: landing page and timeline. Public. |
| `app/(private)/` | The control room at `/gtm`. Behind GitHub sign-in, and every page checks the session again. |
| `lib/public-routes.ts` | The public allowlist the middleware and the boundary check both read. |
| `lib/gtm/` | The board's data layer: `public.ts` for the two public tables, `private.ts` for everything else. |
| `db/migrations/` | The board's schema. |
| `docs/me/` | PERSONAL-TRUTH (approved facts), denylist.json, bio, achievements, audience (ICP), takes, stories, ideas, voice |
| `docs/strategy/` | STRATEGY (positioning, platforms, 90-day goal), WORKLOG (dated decisions) |
| `docs/research/` | How the engines work, TRENDS digest, daily briefs in `briefs/` |
| `content/` | Drafts per platform, `status: pending` until he approves |
| `schedules/` | One requirements file per standing schedule |
| `agents/` | The rules and skills every agent run follows |
| `scripts/verify.mjs` | The gate: denylist, AI-slop and craft, per draft |
| `scripts/evals/` | The suite: 160 checks over drafts, briefs, links, brand leaks and schedules |
| `ops/` | Run ledger, lane graph, findings |
| `infra/postiz/` | Publishing config for his hosted Postiz |

Start here index: [docs/SSOT-INDEX.md](docs/SSOT-INDEX.md). Standing schedules: [SCHEDULES.md](SCHEDULES.md).

## Daily use

```bash
pnpm dev                      # the site and the control room on :3000
node scripts/verify.mjs       # gate every staged draft
node scripts/evals/run-evals.mjs   # the whole suite
node scripts/check-public-boundary.mjs   # public data and public routes
node scripts/research/radar.mjs --days 7 # trend scan, writes a digest section
```

## Who does what

- **Instinct:** researches, organizes his context, drafts (`status: pending`), runs the gates and the evals. Never publishes, never sets `approved`, never touches his accounts.
- **Vaibhav:** answers context questions, approves drafts, queues them to his hosted Postiz and approves each there. Facebook and the portfolio itself he posts by hand.

## Branches and deploys

`main` is what deploys. Work happens on `instinct` with a pull request against `main`, and he merges. Deploy from `main` only; builds from other branches send him failed-build email.
