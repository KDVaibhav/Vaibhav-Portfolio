// Pure check functions for the personal repo's output types. Each returns { pass, fails[] } (or a count).
// They read text, not files, so tests can feed known good and known bad strings.
const URL_RE = /https?:\/\/[^\s)>\]]+/;
const TAG = /\[(confirmed|reported|developing)/i;
const BRAND = new RegExp(['brr' + 'ainy', 'equi' + 'brik'].join('|'), 'i');
const MONTHS = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';
const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const res = fails => ({ pass: fails.length === 0, fails });

// 1. Networking events tracker: each upcoming event needs a date, an evidence tag, an organizer URL, and not be in the past.
export function checkEvents(md, today = new Date()) {
  const fails = [];
  const up = md.split(/^## /m).find(s => /^Upcoming/i.test(s));
  if (!up) return res(['no "Upcoming" section']);
  for (const b of up.split(/^### /m).slice(1)) {
    const head = b.split('\n')[0];
    const name = head.slice(0, 50);
    const m = head.match(new RegExp(`(${MONTHS})[a-z]*\\s+(\\d{1,2})(?:\\s*-\\s*(?:(?:${MONTHS})[a-z]*\\s+)?(\\d{1,2}))?,\\s*(\\d{4})`));
    if (!m) { fails.push(`no date in heading: ${name}`); }
    else {
      const end = new Date(+m[4], MON[m[1]], +(m[3] || m[2]), 23, 59);
      if (end < today) fails.push(`past event still listed as upcoming: ${name}`);
    }
    if (!TAG.test(b)) fails.push(`no evidence tag: ${name}`);
    if (!URL_RE.test(b)) fails.push(`no organizer URL: ${name}`);
  }
  return res(fails);
}

// 2. Reel and video notes: reel-style rules (agents/rules/reel-style-rules.md) plus no company and no location.
const REEL_BAD = [
  { id: 'push-in', re: /\b(push-in|ken burns|slow zoom)\b/i },
  { id: 'slideshow', re: /\bslideshow\b/i },
  { id: 'cinematic push-in', re: /\b(cinematic)\b.*\b(push-in|zoom|pan)\b|\b(push-in|zoom|pan)\b.*\bcinematic\b/i },
];
const NEGATION = /\b(no|not|never|avoid|rejected|reject|without|don't|do not|standing rule against|ruled out|banned)\b/i;
export function checkReel(text) {
  const fails = [];
  text.split('\n').forEach((line, i) => {
    for (const r of REEL_BAD) if (r.re.test(line) && !NEGATION.test(line)) fails.push(`line ${i + 1}: ${r.id} used without a "no/avoid" frame`);
    if (/\b(wareiq|my (job|employer|company))\b/i.test(line) && !NEGATION.test(line)) fails.push(`line ${i + 1}: work or company mention in reel notes`);
    if (/\b(shikohabad|agra|firozabad)\b/i.test(line) && !NEGATION.test(line)) fails.push(`line ${i + 1}: location in reel notes`);
    if (BRAND.test(line)) fails.push(`line ${i + 1}: restricted company name`);
  });
  return res(fails);
}

// 3. UP and local section: no crime, accident, suicide, tragedy items.
const TRAGEDY = /\b(murder(?:ed)?|killed|accident|suicide|rape[sd]?|crash(?:ed)?|encounter|shot dead|loot(?:ed)?|dead body|molest\w*|stabb\w*|drown\w*|fatal)\b/i;
export function checkLocalSection(text) {
  const fails = [];
  text.split('\n').forEach((l, i) => { const m = l.match(TRAGEDY); if (m && /^\s*[-#]/.test(l)) fails.push(`line ${i + 1}: tragedy/crime word "${m[0]}"`); });
  return res(fails);
}

// 4. Market close sections: need the WHY, what would confirm or break, and what to watch.
export function checkCloseSection(text) {
  const fails = [];
  if (!/\bwhy\b/i.test(text)) fails.push('no "why" line (his WHY rule)');
  if (!/confirm/i.test(text) || !/break/i.test(text)) fails.push('no "what would confirm or break" line');
  if (!/watch/i.test(text)) fails.push('no "watch next" line');
  if (!TAG.test(text)) fails.push('no evidence tags');
  return res(fails);
}

// 5. Excluded sources (his rule): Reddit, Product Hunt, X API.
export function checkExcludedSources(text) {
  const fails = [];
  const m = text.match(/https?:\/\/[^\s)]*(reddit\.com|producthunt\.com|api\.twitter\.com|api\.x\.com)[^\s)]*/gi) || [];
  for (const u of m) fails.push(`excluded source URL: ${u.slice(0, 70)}`);
  return res(fails);
}

// 6. Achievements ledger: bio and brand claims need a grade and a public flag; public-ok yes needs [A].
export function checkAchievements(md) {
  const fails = [];
  let approved = 0, unverified = 0;
  for (const b of md.split(/^### /m).slice(1).filter(x => /^\d{4}-?\d*/.test(x))) {
    const head = b.split('\n')[0].slice(0, 50);
    const grade = (b.match(/^- grade:\s*(\[[A?]\])/m) || [])[1];
    const pubRaw = (b.match(/^- public-ok:\s*(.+)/m) || [])[1];
    const pub = pubRaw ? (pubRaw.match(/^(yes|no|ask)/i)?.[1]?.toLowerCase() || 'ruled') : undefined;
    for (const k of ['what', 'evidence']) if (!new RegExp(`^- ${k}:`, 'm').test(b)) fails.push(`missing "${k}": ${head}`);
    if (!grade) fails.push(`missing or bad grade: ${head}`);
    if (!pub) fails.push(`missing or bad public-ok: ${head}`);
    if (pub === 'yes' && grade !== '[A]') fails.push(`public-ok yes without [A]: ${head}`);
    if (grade === '[A]') approved++; if (grade === '[?]') unverified++;
  }
  return { ...res(fails), approved, unverified };
}

// 7. Publish config.
export function checkPublishConfig(cfg, existingDirs = []) {
  const fails = [];
  if (typeof cfg.minLeadHours !== 'number' || cfg.minLeadHours < 0) fails.push('minLeadHours must be a number >= 0');
  for (const [ch, c] of Object.entries(cfg.channels || {})) {
    if (c.via === 'manual' && !c.slot) { /* manual channels may have no slot */ } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.slot || '')) fails.push(`${ch}: slot must be HH:MM`);
    if (!c.via) fails.push(`${ch}: missing via`);
    if (!Array.isArray(c.contentTypes) || !c.contentTypes.length) fails.push(`${ch}: contentTypes missing`);
    if (existingDirs.length && !existingDirs.includes(ch)) fails.push(`${ch}: no content/${ch} folder`);
  }
  return res(fails);
}

// 8. Draft metadata: platform matches the folder, created date is valid, topic present.
export function checkDraftMeta(folder, text) {
  const fails = [];
  const fm = (text.match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
  const get = k => (fm.match(new RegExp(`^${k}:\\s*(.+)$`, 'm')) || [])[1]?.trim();
  const platform = get('platform'), created = get('created'), topic = get('topic');
  if (!platform) fails.push('missing platform'); else if (platform !== folder) fails.push(`platform "${platform}" does not match folder "${folder}"`);
  if (!created || !/^\d{4}-\d\d-\d\d$/.test(created) || isNaN(Date.parse(created))) fails.push('missing or invalid created date');
  if (!topic) fails.push('missing topic');
  return res(fails);
}

// 9. Brand leak across tracked text files (allowed list passed in).
export function checkBrandLeak(files) {
  const fails = [];
  for (const [path, text] of files) if (BRAND.test(text)) fails.push(`restricted name in ${path}`);
  return res(fails);
}

// 10. Relative markdown links resolve (exists(path) supplied by the caller).
export function checkLinks(text, fromDir, exists) {
  const fails = [];
  for (const m of text.matchAll(/\]\((?!https?:|mailto:|#)([^)#\s]+)(?:#[^)]*)?\)/g)) {
    const p = m[1];
    if (!exists(fromDir, p)) fails.push(`broken link: ${p}`);
  }
  return res(fails);
}

// 11. TRENDS evidence rate: share of bullets that carry a URL. A metric, not a pass/fail.
export function trendsEvidenceRate(md) {
  const bullets = md.split('\n').filter(l => /^- /.test(l));
  const withUrl = bullets.filter(l => URL_RE.test(l)).length;
  return { total: bullets.length, withUrl };
}

// 12. Dating profiles log: lines read `name | batch | state | note` with a known state.
const STATES = new Set(['liked', 'skipped', 'skipped in error', 'unacted']);
export function checkProfiles(md) {
  const fails = [];
  let n = 0;
  for (const l of md.split('\n').filter(x => /^- .+ \| .+ \| .+/.test(x))) {
    n++;
    const [name, batch, state] = l.slice(2).split('|').map(x => x.trim());
    if (!/^\d+$/.test(batch)) fails.push(`bad batch number for ${name}`);
    if (!STATES.has(state)) fails.push(`unknown state "${state}" for ${name}`);
  }
  return { ...res(fails), count: n };
}

// 13. Batch log table: liked count never exceeds seen count, dates valid.
export function checkBatchLog(md) {
  const fails = [];
  for (const l of md.split('\n').filter(x => /^\| \d+ \|/.test(x))) {
    const c = l.split('|').map(x => x.trim());
    const seen = +((c[3].match(/^\d+/) || [NaN])[0]), liked = +((c[4].match(/^\d+/) || [0])[0]);
    if (!/^\d{4}-\d\d-\d\d(\s|$)/.test(c[2])) fails.push(`batch ${c[1]}: bad date`);
    if (Number.isNaN(seen)) { fails.push(`batch ${c[1]}: seen is not a number`); continue; }
    if (liked > seen) fails.push(`batch ${c[1]}: liked ${liked} exceeds seen ${seen}`);
  }
  return res(fails);
}

// 14. JEE lane spacing (metric): days since the last brief or draft that mentions JEE.
export function daysSinceLast(datesWithJee, today) {
  if (!datesWithJee.length) return null;
  const last = datesWithJee.sort().pop();
  return Math.floor((today - new Date(last + 'T00:00:00')) / 86400000);
}
