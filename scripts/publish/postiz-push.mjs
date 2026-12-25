#!/usr/bin/env node
/**
 * Push APPROVED personal-GTM drafts to his local Postiz as SCHEDULED posts.
 *
 * Ported from brrainy-gtm's publish-approved.mjs model (2026-10-19), slimmed:
 *   The drafting agent may write to the queue. Only a human may promote,
 *   and in this repo promotion happens twice: he sets status: approved in
 *   git, then he approves each queued post in the Postiz UI before it can
 *   go live (his ruling 2026-10-19, choice A). This script never sends
 *   "now" posts - everything lands in Postiz as a future schedule.
 *
 * Runs on HIS machine (Postiz is localhost; the sandbox cannot reach it).
 * Dry-run by default. Needs POSTIZ_API_KEY from infra/postiz/.env (or env).
 *
 *   node scripts/publish/postiz-push.mjs                 # dry run
 *   node scripts/publish/postiz-push.mjs --publish       # push to Postiz
 *   node scripts/publish/postiz-push.mjs --list-channels # Postiz integrations
 *
 * Draft contract (frontmatter): status: approved, platform: x|linkedin|
 * instagram|youtube, optional publish_at (ISO), optional media: [repo paths].
 * Missing publish_at -> next platform slot from publish.config.json, always
 * at least minLeadHours ahead so he has a review window.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;
const CFG = JSON.parse(readFileSync(new URL('./publish.config.json', import.meta.url), 'utf8'));
const URL_BASE = process.env.POSTIZ_URL || CFG.postizUrl;
const API_KEY = process.env.POSTIZ_API_KEY || readEnvKey();
const PUBLISH = process.argv.includes('--publish');
const LIST = process.argv.includes('--list-channels');

function readEnvKey() {
  try {
    const env = readFileSync(join(ROOT, 'infra/postiz/.env'), 'utf8');
    return env.match(/^POSTIZ_API_KEY=(.+)$/m)?.[1]?.trim() || null;
  } catch { return null; }
}

function parseDraft(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  return { fm, body: m[2].trim(), raw: text, head: m[1] };
}

async function* drafts() {
  for (const platform of await readdir(join(ROOT, 'content'))) {
    const dir = join(ROOT, 'content', platform);
    for (const file of await readdir(dir).catch(() => [])) {
      if (!file.endsWith('.md')) continue;
      const path = join(dir, file);
      const parsed = parseDraft(await readFile(path, 'utf8'));
      if (parsed) yield { path, platform, file, ...parsed };
    }
  }
}

function nextSlot(platform) {
  const slot = CFG.channels[platform]?.slot || '18:30';
  const [h, min] = slot.split(':').map(Number);
  const d = new Date();
  d.setHours(h, min, 0, 0);
  const lead = new Date(Date.now() + CFG.minLeadHours * 3600e3);
  while (d < lead) d.setDate(d.getDate() + 1);
  return d.toISOString();
}

async function api(path, opts = {}) {
  const res = await fetch(`${URL_BASE}/public/v1${path}`, {
    ...opts,
    headers: { Authorization: API_KEY, ...(opts.headers || {}) },
  });
  if (!res.ok) throw new Error(`Postiz ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

if (LIST) {
  if (!API_KEY) { console.error('POSTIZ_API_KEY missing (infra/postiz/.env)'); process.exit(1); }
  for (const ch of await api('/integrations')) console.log(`${ch.id}\t${ch.type}\t${ch.name}`);
  process.exit(0);
}

// Gate first: the whole pipeline is only as strong as the last check.
try {
  execFileSync('node', [join(ROOT, 'scripts/verify.mjs')], { stdio: 'pipe' });
} catch {
  console.error('Gate failed (node scripts/verify.mjs). Fix drafts before pushing.');
  process.exit(1);
}

let pushed = 0, skipped = 0;
for await (const d of drafts()) {
  if (d.fm.status !== 'approved') { skipped++; continue; }
  const cfg = CFG.channels[d.platform];
  if (cfg?.via === 'manual') {
    console.log(`SKIP ${d.file}: ${d.platform} is manual (not a Postiz channel) - he publishes it himself`);
    skipped++; continue;
  }
  if (!cfg?.channelId) {
    console.log(`SKIP ${d.file}: no channelId for ${d.platform} in publish.config.json`);
    skipped++; continue;
  }
  const date = d.fm.publish_at || nextSlot(d.platform);
  console.log(`${PUBLISH ? 'PUSH' : 'DRY '} ${d.platform}/${d.file} -> ${cfg.channelId} at ${date}`);
  console.log(`     ${d.body.split('\n')[0].slice(0, 80)}`);
  if (!PUBLISH) { pushed++; continue; }
  if (!API_KEY) { console.error('POSTIZ_API_KEY missing (infra/postiz/.env)'); process.exit(1); }
  const images = [];
  for (const rel of (d.fm.media || '').replace(/[\[\]]/g, '').split(',').map(s => s.trim()).filter(Boolean)) {
    const buf = readFileSync(join(ROOT, rel));
    const form = new FormData();
    form.append('file', new Blob([buf]), rel.split('/').pop());
    const up = await api('/upload', { method: 'POST', body: form });
    images.push({ id: up.id, path: up.path });
  }
  const created = await api('/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'schedule', // never "now" - choice A: he approves in Postiz
      date, shortLink: false, tags: [],
      posts: [{ integration: { id: cfg.channelId }, value: [{ content: d.body, image: images }], settings: {} }],
    }),
  });
  const id = created?.[0]?.postId || created?.[0]?.id || '';
  const head = d.head
    .replace(/^status:.*$/m, 'status: queued')
    + `\npostiz_id: ${id}\nscheduled_for: ${date}`;
  await writeFile(d.path, `---\n${head}\n---\n${d.body}\n`);
  console.log(`     queued in Postiz, id ${id}; draft marked status: queued`);
  pushed++;
}
console.log(`\n${pushed} ${PUBLISH ? 'pushed' : 'would push'}, ${skipped} skipped (not approved / no channel).`);
if (!PUBLISH) console.log('Dry run. Re-run with --publish to send.');
