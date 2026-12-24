This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

Three things before the app is useful: Node 20+, a Neon database, and a GitHub OAuth app.
After that it is one command.

### 1. A database

Create a project at [neon.tech](https://neon.tech) and copy the connection string it gives
you (`postgresql://...@ep-....neon.tech/neondb?sslmode=require`). A local Postgres will not
work: the app talks to Neon over HTTP, so `postgresql://postgres@127.0.0.1:5432/...` fails
at the first query however correct it looks in `psql`.

### 2. Local environment

```bash
cp .env.example .env.local
```

Fill in `DATABASE_URL` with the Neon string, `AUTH_SECRET` with `openssl rand -base64 32`,
and the GitHub OAuth values described under [Who gets in](#who-gets-in).
`GITHUB_ALLOWED_USER_IDS` is your numeric GitHub id; empty means nobody gets in.

### 3. Database, in one command

```bash
pnpm setup:db
```

It reads `.env.local` itself, so nothing has to be exported into your shell first: a real
environment variable wins over `.env.local`, which wins over `.env`, the same order Next.js
uses. It applies `db/migrations/0001_events.sql`, seeds the fleet from `data/fleet.json` in its four
zones through `entity_apply` - the same write path the app uses - and prints what it did. Running
it twice changes nothing: the migration is idempotent and the seed writes by id, so a
second run finds every agent already there. It refuses a `DATABASE_URL` that is missing,
malformed, or not a Neon endpoint, and it never prints the connection string.

### 4. Run it

```bash
pnpm dev
```

[http://localhost:3000](http://localhost:3000) is the public site. Sign in with GitHub and
open `/gtm` for the floor and `/gtm/board` for the board.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

---

## The private side: the GTM board

This app has two sides, in two route groups:

| Group | Who | What |
|---|---|---|
| `app/(public)` | anyone | The portfolio: home, timeline, projects. |
| `app/(private)` | one GitHub account | `/gtm/board`, the scratchboard: every task, who owns it, what changed and when, with each task's full history and any past version. |

The GTM repo (`KDVaibhav/KDVaibhav-GTM`) stays the data store for drafts, briefs and schedules. The
database holds the board.

### Who gets in

Auth.js with the GitHub provider, allowlisted on the numeric GitHub account id in
`GITHUB_ALLOWED_USER_IDS`. An empty list lets nobody in, so a missing variable fails
closed. Three checks, because one is not enough:

1. `middleware.ts` redirects `/gtm/*` to sign-in when there is no session.
2. `app/(private)/layout.tsx` calls `requireUser()`.
3. Every private page and route handler calls `requireUser()` or `currentUser()` itself,
   because middleware does not run for server actions or route handlers.

### The boundary between public and private

Public pages may read data, but only through `lib/gtm/public.ts`, which filters
`visibility = 'public'` and touches only `content_items` and `metrics`. Private reads and
all writes live in `lib/gtm/private.ts`. `scripts/check-public-boundary.mjs` runs as
`prebuild`, so a public route that names a private table, imports the private module or
queries a public table directly fails the build. It has a self-test:
`npm run check:boundary:self`.

### Writing to the board

One endpoint, two callers, one log:

- An agent: `POST /api/board/events` with `Authorization: Bearer <BOARD_TOKEN>` and
  `actor` in the body. The token comes from the vault and is set in Vercel; it is never
  committed. Separate from the cookie session on purpose, so an agent never needs a login.
- The owner: the same endpoint with a signed-in session; the actor is his own name. On the
  board he adds a task from the form and moves cards between lanes; on a task he changes
  status, owner and the blocked reason, and adds a note.

Both callers go through one database function, `entity_apply`, so the history and the
current state are written in one statement and cannot disagree. One write, one actor, one
place in the log. `task_apply` is a thin wrapper that names the type for the board.

### When two people change the same task

Every page carries the version it was rendered from (`seq`). A write sends it back as
`expected_seq`, and `task_apply` refuses the write when the task has moved since, so the
later write cannot silently overwrite the earlier one: the page says the task changed and
reloads. An agent call without `expected_seq` is last-write-wins, which is the default for
the token path. Either way nothing is lost: the earlier value stays in the history and a
revert puts it back.

```bash
curl -X POST "$BOARD_URL/api/board/events" \
  -H "authorization: Bearer $BOARD_TOKEN" -H "content-type: application/json" \
  -d '{"actor":"instinct","task":{"id":"t-board","title":"Build the board","lane":"board","status":"doing","owner":"instinct"},"note":"schema applied"}'
```

The same endpoint writes every registered type. `task` is what the board sends; the
generic form names the type and its fields directly:

```bash
curl -X POST "$BOARD_URL/api/board/events" \
  -H "authorization: Bearer $BOARD_TOKEN" -H "content-type: application/json" \
  -d '{"entity":"run","id":"r-2026-12-21-brief","actor":"instinct",
       "changes":{"lane":"startups-tech-brief","task_id":"t-board","started_at":"2026-12-21T09:00:00Z",
                  "outcome":"findings","findings":3,"ref":"docs/research/briefs/2026-12-21.md"}}'
```

`runs` is the proof that this is not tasks-shaped: it has its own columns, its own required
field (`lane`), an enum the table checks (`ok`, `quiet`, `findings`, `failed`, `skipped`) and
a number (`findings`). It is written and reverted through the same endpoint and the same
function, and it has no page.

Only `task` has a page today. `content_items`, `approvals`, `people` and `metrics` are
registered the same way but nothing writes them yet: they are the shape for the next steps,
not working features.

`mode: "revert"` with `to_seq` puts a task back to what it was after that event. It is a
new event, never a delete, so the bad update stays in the history next to the correction.
`GET /api/board/drift` replays every projection and reports rows that disagree with their
own events; it reports and never corrects. `entity_revert` is the generic name;
`task_revert` is the same thing for tasks.

### Where the agent map gets its data

`/gtm` is the agent map: 28 figures in four rooms, one per live agent, with state, the task
in hand and what moved in the last hour. It reads one table and one file, in that order.

1. **The database.** `agents` is a projection like every other type: one row per agent,
   written through `POST /api/board/events` as `entity: "agent"`. The page calls
   `getFloor()` (`lib/gtm/floor.ts`), which reads it. This is the live path.
2. **The snapshot.** `data/fleet.json`, loaded by `lib/gtm/fleet.ts`. The page uses it only
   when the database has no agents, which is the state before setup is finished. It says so
   on the page rather than showing an empty floor while the fleet is working.

To refresh, or to switch the page from the snapshot to the live table:

```bash
BOARD_URL=https://<your-domain> BOARD_TOKEN=<from the vault> pnpm agents:sync
```

`scripts/gtm/agents-sync.mjs` reads `data/fleet.json`, checks every zone and state against
the same two enums the database enforces, and writes one agent entity per row through the
board endpoint. It is a dry run unless you pass `--write`. It needs no database access of
its own, so any agent holding `BOARD_URL` and `BOARD_TOKEN` can run it.

Refreshing the snapshot itself is a separate step: whoever can see the live task list writes
`data/fleet.json` (same shape, `generated_at` updated) and runs the sync.

### Adding an entity type

Three things, none of them in the write path:

1. A projection table with the columns the type has, its constraints, `visibility`,
   `seq`, `created_by`, `updated_at`.
2. One row in `entity_types`: the table name, the writable columns, the required ones.
   That row is the whole allowlist. The table name is quoted from the row and every value
   is passed as a parameter, so nothing a caller writes becomes SQL.
3. A page, if the type needs one.

Then `POST /api/board/events` with `entity`, `id` and `changes` writes it, `entity_revert`
puts it back, and `/api/board/drift` covers it.

### Schema

`db/migrations/0001_events.sql`. One append-only `events` table (scope, entity_type,
entity_id, seq, at, actor, type, payload, note, caused_by, visibility) is the only source
of truth; `tasks`, `content_items`, `runs`, `approvals`, `people` and `metrics` are
projections over it, and `meta` holds `schema_version` and `last_looked_at`. An entity is
(scope, entity_type, entity_id), so a run and a task may share an id without sharing a
history or a sequence. Every table carries `visibility`, `private` by default.
`entity_state(entity_type, scope, entity_id, upto_seq)` replays to any past point. The
append-only rule is enforced by a trigger, so UPDATE and DELETE on `events` fail in the
database. `entity_types` is the registration map; `projection_drift(table)` replays one
projection and reports rows that disagree with their events.

Apply it once, against the database Neon gives you:

```bash
pnpm setup:db
```

### Environment variables

Nothing here is committed. Locally they go in `.env.local` (gitignored); on Vercel they
are project environment variables.

| Variable | Who sets it | What it is |
|---|---|---|
| `DATABASE_URL` | Neon, added from the Vercel Marketplace | Postgres connection string. Injected automatically; never paste it into the repo. The integration can also give each git branch its own database branch. |
| `AUTH_SECRET` | **you, in Vercel** | Signs the session cookie. Generate with `openssl rand -base64 32`. |
| `AUTH_GITHUB_ID` | **you, in Vercel** | Client id of the GitHub OAuth app. |
| `AUTH_GITHUB_SECRET` | **you, in Vercel** | Client secret of that OAuth app. |
| `GITHUB_ALLOWED_USER_IDS` | **you, in Vercel** | Your numeric GitHub account id. The only account let in. Empty means nobody. |
| `BOARD_TOKEN` | **you, in Vercel** | The agent write token. Long random string, also stored in the vault so agents can use it. |

The GitHub OAuth app needs one callback URL: `https://<your-domain>/api/auth/callback/github`.
For local work add `http://localhost:3000/api/auth/callback/github` too.

Local run: `cp .env.example .env.local`, fill it in, `pnpm setup:db`, `pnpm dev`.

### Not ported yet

The board is the first private page. The other GTM tabs (drafts, briefs, schedules,
calendar, dating) are still in the GTM repo's own dashboard and need one decision before
they move: how this app reads the private GTM repo (a GitHub token at request time, or
content synced into the database as `content_items`). Nothing was invented for them here.
