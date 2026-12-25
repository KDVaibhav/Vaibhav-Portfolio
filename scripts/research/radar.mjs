#!/usr/bin/env node
/**
 * HN trend radar for his topics. Two lanes, per the 2026-10-14 recall audit:
 *   lane 1 (targeted): Algolia search_by_date per pack phrase
 *   lane 2 (broad):    HN front page + umbrella scan terms, triaged by topic
 *
 * Usage:
 *   node scripts/research/radar.mjs [--days 7] [--json] [--write]
 *   --write appends a dated section to docs/research/TRENDS.md
 *
 * Integrity rule: a source that fails prints "no data (<source>)", never a
 * simulated result.
 */
import { readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const packs = JSON.parse(readFileSync(join(ROOT, 'scripts/research/query-packs.json'), 'utf8')).topics;
const args = process.argv.slice(2);
const days = Number(args[args.indexOf('--days') + 1] || 7);
const asJson = args.includes('--json');
const write = args.includes('--write');
const since = Math.floor(Date.now() / 1000) - days * 86400;

async function algolia(params) {
  const url = `https://hn.algolia.com/api/v1/${params}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const seen = new Map(); // objectID -> {title, url, points, comments, created, topics:Set, lane}

function add(hit, topic, lane) {
  const id = hit.objectID;
  if (!seen.has(id)) {
    seen.set(id, {
      id,
      title: hit.title,
      link: `https://news.ycombinator.com/item?id=${id}`,
      points: hit.points ?? 0,
      comments: hit.num_comments ?? 0,
      created: hit.created_at,
      topics: new Set(),
      lane,
    });
  }
  seen.get(id).topics.add(topic);
}

const failures = [];

// Lane 1: targeted phrases
for (const [topic, pack] of Object.entries(packs)) {
  if (!Array.isArray(pack.hn)) continue; // web-only topics (india-internal, up-shikohabad, content-trends) have no HN lane
  for (const q of pack.hn) {
    try {
      const r = await algolia(`search_by_date?query=${encodeURIComponent(q)}&tags=story&hitsPerPage=20&numericFilters=created_at_i>${since}`);
      r.hits.forEach(h => add(h, topic, 'targeted'));
    } catch (e) {
      failures.push(`hn algolia "${q}": ${e.message}`);
    }
  }
}

// Lane 2: front page triaged by umbrella scan terms
try {
  const fp = await algolia('search?tags=front_page');
  for (const h of fp.hits) {
    const title = (h.title || '').toLowerCase();
    for (const [topic, pack] of Object.entries(packs)) {
      if (Array.isArray(pack.scan) && pack.scan.some(term => title.includes(term))) add(h, topic, 'front-page');
    }
  }
} catch (e) {
  failures.push(`hn front page: ${e.message}`);
}

const items = [...seen.values()].sort((a, b) => b.points - a.points);

if (asJson) {
  console.log(JSON.stringify({ since_days: days, count: items.length, items: items.map(i => ({ ...i, topics: [...i.topics] })), failures }, null, 2));
  process.exit(0);
}

const date = new Date().toISOString().slice(0, 10);
let md = `\n## ${date} HN radar (last ${days} days)\n\n`;
if (!items.length && !failures.length) md += 'No matching threads found.\n';
const byTopic = {};
for (const i of items) for (const t of i.topics) (byTopic[t] ||= []).push(i);
for (const [topic, list] of Object.entries(byTopic)) {
  md += `\n### ${topic} (${packs[topic].weight})\n`;
  for (const i of list.slice(0, 15)) {
    md += `- ${i.title} - ${i.points} pts, ${i.comments} comments, ${i.lane} - ${i.link}\n`;
  }
  if (list.length > 15) md += `- ...and ${list.length - 15} more\n`;
}
for (const f of failures) md += `\n- no data (${f})`;

if (write) {
  appendFileSync(join(ROOT, 'docs/research/TRENDS.md'), md + '\n');
  console.log(`Appended to docs/research/TRENDS.md: ${items.length} unique threads, ${failures.length} source failure(s).`);
} else {
  console.log(md);
}
