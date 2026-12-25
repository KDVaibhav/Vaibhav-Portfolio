#!/usr/bin/env node
/**
 * Reddit thin lane: a few subreddits and phrases per topic, top of the week.
 * Kept thin on purpose; this is a radar, not an archive.
 *
 * Usage: node scripts/research/reddit.mjs [--json]
 * A blocked or failed source prints "no data (reddit ...)".
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const packs = JSON.parse(readFileSync(join(ROOT, 'scripts/research/query-packs.json'), 'utf8')).topics;
const asJson = process.argv.includes('--json');
const UA = 'personal-trend-radar/0.1 (research; respectful of rate limits)';

async function reddit(path) {
  const res = await fetch(`https://www.reddit.com${path}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const items = new Map();
const failures = [];

for (const [topic, pack] of Object.entries(packs)) {
  for (const sub of pack.reddit.subreddits.slice(0, 3)) {
    try {
      const r = await reddit(`/r/${sub}/top.json?t=week&limit=10`);
      for (const c of r.data.children) {
        const d = c.data;
        if (!items.has(d.id)) {
          items.set(d.id, {
            title: d.title, link: `https://www.reddit.com${d.permalink}`,
            subreddit: sub, score: d.score, comments: d.num_comments, topics: new Set(),
          });
        }
        items.get(d.id).topics.add(topic);
      }
    } catch (e) {
      failures.push(`r/${sub}: ${e.message}`);
    }
  }
}

const list = [...items.values()].sort((a, b) => b.score - a.score);
if (asJson) {
  console.log(JSON.stringify({ count: list.length, items: list.map(i => ({ ...i, topics: [...i.topics] })), failures }, null, 2));
  process.exit(0);
}
console.log(`# Reddit thin lane (top of week)\n`);
for (const i of list.slice(0, 30)) {
  console.log(`- [r/${i.subreddit}] ${i.title} - ${i.score} pts, ${i.comments} comments - ${i.link}`);
}
for (const f of failures) console.log(`\n- no data (reddit ${f})`);
if (!list.length && !failures.length) console.log('No matching posts found.');
