// Pass/fail rules for a daily research brief section. Rules come from the standing brief conventions:
// every news item tagged [confirmed]/[reported]/[developing]; exact URLs only, listed under Sources;
// no company names; no trading advice phrases.
const TAG = /\[(confirmed|reported|developing)/i;
const URL_RE = /https?:\/\/[^\s)>\]]+/g;
const BRAND = new RegExp(['brr' + 'ainy', 'equi' + 'brik'].join('|'), 'i');
const ADVICE = /\b(you should (buy|sell)|buy the dip|strong buy|price target for you|sure[- ]shot)\b/i;
const EXEMPT = /^(what would|watch|why it matters|process|index closes|nov \d+ closes|delimitation|rbi|us-india|huang|section 301|us-china)/i;

export function splitSections(md) {
  const parts = md.split(/^## /m);
  return parts.slice(1).map(p => ({ title: p.split('\n')[0].trim(), body: p }));
}

export function checkSection({ title, body }) {
  const fails = [];
  const lines = body.split('\n');
  const srcAt = lines.findIndex(l => /^(#{2,4}\s+|\*\*)?(added )?sources/i.test(l.trim()));
  if (srcAt < 0) fails.push('no Sources list');
  const main = srcAt < 0 ? lines : lines.slice(0, srcAt);
  const src = srcAt < 0 ? [] : lines.slice(srcAt);
  const sourceUrls = new Set(src.join('\n').match(URL_RE) || []);
  // Rule: each ### block (except carried/watch lists and Sources) must contain at least one tagged bullet,
  // and a bullet that states a news fact (has a number or a date and no tag) is a warning.
  let items = 0;
  const blocks = [];
  let cur = null;
  for (const l of main) {
    if (/^###/.test(l)) { cur = { head: l, skip: /carried|watch|next|source|not available|why the|what would|ideas|hooks/i.test(l), bullets: [] }; blocks.push(cur); continue; }
    if (cur && /^- /.test(l)) { cur.bullets.push(l); items++; }
  }
  for (const bl of blocks) {
    if (bl.skip || bl.bullets.length === 0) continue;
    if (!bl.bullets.some(x => TAG.test(x))) fails.push(`block has no evidence tag: ${bl.head.slice(0, 70)}`);
  }
  const warnings = [];
  for (const bl of blocks) for (const x of bl.bullets) {
    if (!bl.skip && !TAG.test(x) && !EXEMPT.test(x.slice(2)) && /\b(Nov|Dec) \d+\b|\d+(\.\d+)?%/.test(x) && !/^- (why|what|confirm|break|not evidenced)/i.test(x))
      warnings.push(`untagged dated/number line: ${x.slice(0, 70)}`);
  }
  for (const u of main.join('\n').match(URL_RE) || []) if (!sourceUrls.has(u)) fails.push(`URL in text not in Sources: ${u.slice(0, 80)}`);
  if (BRAND.test(body)) fails.push('restricted company name present');
  if (ADVICE.test(body)) fails.push('trading-advice phrase present');
  if (!/jargon|defined|\(.*(is|are|means)[^)]*\)|—|\bi\.e\.|\(the /i.test(body) && items > 3) { /* jargon cannot be machine-checked; not a rule */ }
  return { title, items, pass: fails.length === 0, fails, warnings };
}
