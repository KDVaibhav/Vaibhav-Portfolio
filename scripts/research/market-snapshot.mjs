#!/usr/bin/env node
/**
 * Market snapshot for the daily brief: India (Nifty 50), US indices, key chip
 * names, oil, gold. Source: CNBC public quote webservice (no key).
 *
 * Usage: node scripts/research/market-snapshot.mjs [--json]
 * A symbol that fails reports "no data (<symbol>)", never an invented number.
 * Numbers are quotes, not advice.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const packs = JSON.parse(readFileSync(join(ROOT, 'scripts/research/query-packs.json'), 'utf8')).topics;
const watchlist = packs.markets.watchlist;
const asJson = process.argv.includes('--json');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126.0 Safari/537.36';

const url = 'https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols='
  + encodeURIComponent(watchlist.join('|'))
  + '&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json';

let rows = [];
const failures = [];
try {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = await res.json();
  for (const q of d.FormattedQuoteResult.FormattedQuote) {
    if (!q.last) { failures.push(q.symbol); continue; }
    rows.push({
      symbol: q.symbol, name: q.shortName || q.name || q.symbol,
      last: q.last, change_pct: q.change_pct, direction: q.changetype,
      as_of: q.last_time,
    });
  }
} catch (e) {
  console.log(asJson ? JSON.stringify({ error: e.message }) : `no data (cnbc: ${e.message})`);
  process.exit(0);
}

if (asJson) { console.log(JSON.stringify({ rows, failures }, null, 2)); process.exit(0); }
console.log('# Market snapshot (CNBC quote cache)\n');
for (const r of rows) console.log(`- ${r.name} (${r.symbol}): ${r.last} (${r.change_pct} ${r.direction}, as of ${r.as_of})`);
for (const f of failures) console.log(`- no data (${f})`);
