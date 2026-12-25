# Postiz (local) for the personal GTM

His Postiz runs on his Mac (`http://localhost:5055`, docker-compose). It is
deliberately not hosted (his decision 2026-10-06), so Instinct's sandbox can
never reach it: every script here runs on his machine, and the API key lives
only in `infra/postiz/.env` (gitignored, never chat, never the vault).

## The loop (his ruling 2026-10-19, choice A)

1. Instinct researches and stages drafts (`status: pending`), gate-clean.
2. He reviews a draft and sets `status: approved` (optional `publish_at:`,
   else the platform slot in `scripts/publish/publish.config.json` is used,
   always at least `minLeadHours` ahead).
3. On his machine: `node scripts/publish/postiz-push.mjs --publish` pushes
   approved drafts to Postiz as SCHEDULED posts (never "now") and marks them
   `status: queued`. Nothing is live yet.
4. He approves each post in the Postiz UI/calendar. Only then can it fire.
5. `node scripts/publish/postiz-status-sync.mjs --write` flips published
   posts to `status: posted` with the live link.

He runs it manually (his decision 2026-10-19, no poller):

```
cd KDVaibhav-GTM && git pull
node scripts/publish/postiz-push.mjs --publish        # approved -> Postiz queue
node scripts/publish/postiz-status-sync.mjs --write   # queue -> posted + links
```

Approval (steps 2 and 4) stays human by design.

## One-time setup (his machine)

1. Postiz UI -> Settings -> Developer -> Access -> generate an API key.
2. `cp infra/postiz/.env.example infra/postiz/.env` and paste the key.
3. Connect channels in the Postiz UI and put each channel id in
   `scripts/publish/publish.config.json` (`--list-channels` prints them):
   - LinkedIn: OAuth in the UI (easiest).
   - Instagram `vaibhav.2028`: needs a professional account linked to a
     Facebook page.
   - X `Vaibhav48955024`: needs X developer app keys in the Postiz env
     (brrainy's X hit this same hurdle; see brrainy-gtm
     docs/company/POSTIZ-SETUP.md).
   - Threads: supported by Postiz, usually connects through the same Meta
     login as Instagram.
   - Facebook: MANUAL (his decision 2B, 2026-10-19). Postiz posts to Pages
     and groups, not personal profiles, and his family/community content
     belongs on his personal profile - he posts those himself.
   - Portfolio website: NOT a Postiz channel. via: manual in the config -
     he publishes himself; the push script always skips it.
4. Sanity: `node scripts/publish/postiz-push.mjs` (dry run) and
   `node scripts/publish/postiz-push.mjs --list-channels`.

## Hard-won Postiz notes (from brrainy-gtm/scripts/marketing/postiz.sh)

- After editing Postiz's own .env, RECREATE the app container
  (`docker compose up -d --no-deps postiz`); `restart` reuses the baked env
  and the new credential looks ignored.
- After any Mac reboot, check the Temporal worker actually reconnected;
  a healthy container with no worker leaves every due post silently stuck
  in QUEUE.
