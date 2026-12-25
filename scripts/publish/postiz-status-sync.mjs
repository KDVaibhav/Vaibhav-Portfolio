#!/usr/bin/env node
/**
 * Sync Postiz post states back into the repo (result tracking seed).
 *
 * For every draft with status: queued and a postiz_id, ask Postiz for the
 * post; when it is PUBLISHED, mark the draft status: posted and record the
 * link when Postiz returns one. Runs on his machine (localhost Postiz).
 *
 *   node scripts/publish/postiz-status-sync.mjs            # dry run
 *   node scripts/publish/postiz-status-sync.mjs --write    # update drafts
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;
const CFG = JSON.parse(readFileSync(new URL('./publish.config.json', import.meta.url), 'utf8'));
const URL_BASE = process.env.POSTIZ_URL || CFG.postizUrl;
const API_KEY = process.env.POSTIZ_API_KEY || (() => {
  try { return readFileSync(join(ROOT, 'infra/postiz/.env'), 'utf8').match(/^POSTIZ_API_KEY=(.+)$/m)?.[1]?.trim(); }
  catch { return null; }
})();
const WRITE = process.argv.includes('--write');

if (!API_KEY) { console.error('POSTIZ_API_KEY missing (infra/postiz/.env)'); process.exit(1); }

async function api(path) {
  const res = await fetch(`${URL_BASE}/public/v1${path}`, { headers: { Authorization: API_KEY } });
  if (!res.ok) throw new Error(`Postiz ${path}: ${res.status}`);
  return res.json();
}

const start = new Date(Date.now() - 30 * 86400e3).toISOString();
const end = new Date(Date.now() + 30 * 86400e3).toISOString();
const posts = await api(`/posts?startDate=${start}&endDate=${end}`);
const byId = new Map(posts.map(p => [p.id, p]));

let updated = 0;
for (const platform of await readdir(join(ROOT, 'content'))) {
  const dir = join(ROOT, 'content', platform);
  for (const file of await readdir(dir).catch(() => [])) {
    if (!file.endsWith('.md')) continue;
    const path = join(dir, file);
    const text = await readFile(path, 'utf8');
    const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) continue;
    const id = m[1].match(/^postiz_id:\s*(.+)$/m)?.[1]?.trim();
    if (!/^status:\s*queued/m.test(m[1]) || !id) continue;
    const post = byId.get(id);
    if (!post) { console.log(`${platform}/${file}: id ${id} not found in Postiz window`); continue; }
    console.log(`${platform}/${file}: Postiz state ${post.state}`);
    if (post.state === 'PUBLISHED') {
      const head = m[1].replace(/^status:.*$/m, 'status: posted')
        + (post.releaseURL ? `\nposted_url: ${post.releaseURL}` : '');
      if (WRITE) { await writeFile(path, `---\n${head}\n---\n${m[2].trim()}\n`); updated++; }
      console.log(`  -> ${WRITE ? 'marked posted' : 'would mark posted'}${post.releaseURL ? ' ' + post.releaseURL : ''}`);
    }
  }
}
console.log(`\n${updated} draft(s) marked posted.${WRITE ? '' : ' Dry run - re-run with --write.'}`);
