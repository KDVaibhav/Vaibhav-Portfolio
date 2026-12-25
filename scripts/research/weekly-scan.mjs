#!/usr/bin/env node
/**
 * Weekly scan: Techmeme headlines, arXiv per topic, and a 30-day HN backfill
 * for slow threads a 7-day window misses. Product Hunt needs an API token;
 * without one it reports "no data", never a fake list.
 *
 * Usage: node scripts/research/weekly-scan.mjs [--json]
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const packs = JSON.parse(readFileSync(join(ROOT, 'scripts/research/query-packs.json'), 'utf8')).topics;
for (const k of Object.keys(packs)) { const v = packs[k]; if (!v || typeof v !== 'object' || Array.isArray(v) || (!Array.isArray(v.scan) && !Array.isArray(v.targeted))) delete packs[k]; } // skip metadata keys (fix 2026-10-18: crashed on _note)
const asJson = process.argv.includes('--json');
const failures = [];

function decodeEntities(t) {
  return t.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (m, e) => ({
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  })[e] ?? (e.startsWith('#x') ? String.fromCodePoint(parseInt(e.slice(2), 16))
       : e.startsWith('#') ? String.fromCodePoint(parseInt(e.slice(1), 10)) : m));
}
const out = { techmeme: [], arxiv: [], hn_backfill: [] };

// Techmeme RSS
try {
  const res = await fetch('https://www.techmeme.com/feed.xml', { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>[\s\S]*?<\/item>/g)];
  const terms = Object.values(packs).flatMap(p => p.scan);
  out.techmeme = items
    .map(m => ({ title: decodeEntities(m[1].replace(/<!\[CDATA\[|\]\]>/g, '')).trim(), link: m[2].trim() }))
    .filter(i => terms.some(t => i.title.toLowerCase().includes(t)))
    .slice(0, 20);
} catch (e) {
  failures.push(`techmeme: ${e.message}`);
}

// arXiv API for topics that have terms
const arxivSeen = new Set();
for (const [topic, pack] of Object.entries(packs)) {
  for (const q of (pack.arxiv || []).slice(0, 2)) {
    try {
      const query = q.split(/\s+/).map(w => `all:"${w}"`).join('+AND+');
      const res = await fetch(`https://export.arxiv.org/api/query?search_query=${query}&sortBy=submittedDate&sortOrder=descending&max_results=5`, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      const entries = [...xml.matchAll(/<entry>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<id>([\s\S]*?)<\/id>[\s\S]*?<\/entry>/g)];
      entries.forEach(m => {
        const link = m[2].trim();
        if (arxivSeen.has(link)) return;
        arxivSeen.add(link);
        out.arxiv.push({ topic, title: decodeEntities(m[1].replace(/\s+/g, ' ')).trim(), link });
      });
    } catch (e) {
      failures.push(`arxiv "${q}": ${e.message}`);
    }
  }
}

// HN 30-day backfill: high-signal threads on umbrella terms
const since30 = Math.floor(Date.now() / 1000) - 30 * 86400;
for (const [topic, pack] of Object.entries(packs)) {
  for (const term of pack.scan.slice(0, 2)) {
    try {
      const res = await fetch(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(term)}&tags=story&hitsPerPage=5&numericFilters=created_at_i>${since30},points>150`, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const r = await res.json();
      r.hits.forEach(h => out.hn_backfill.push({ topic, title: h.title, points: h.points, link: `https://news.ycombinator.com/item?id=${h.objectID}` }));
    } catch (e) {
      failures.push(`hn backfill "${term}": ${e.message}`);
    }
  }
}

if (asJson) {
  console.log(JSON.stringify({ ...out, product_hunt: 'no data (product hunt token not configured)', failures }, null, 2));
  process.exit(0);
}
console.log('# Weekly scan\n');
console.log('## Techmeme (topic-matched)');
out.techmeme.forEach(i => console.log(`- ${i.title} - ${i.link}`));
if (!out.techmeme.length) console.log('- none matched');
console.log('\n## arXiv (recent)');
out.arxiv.slice(0, 15).forEach(i => console.log(`- [${i.topic}] ${i.title} - ${i.link}`));
if (!out.arxiv.length) console.log('- none');
console.log('\n## HN 30-day backfill (>150 pts)');
const seen = new Set();
out.hn_backfill.filter(i => !seen.has(i.link) && seen.add(i.link)).slice(0, 15)
  .forEach(i => console.log(`- [${i.topic}] ${i.title} - ${i.points} pts - ${i.link}`));
console.log('\n## Product Hunt');
console.log('- no data (product hunt token not configured)');
for (const f of failures) console.log(`\n- no data (${f})`);
