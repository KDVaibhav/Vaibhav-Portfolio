// Pass/fail rules for the second set of gates (see check-more.mjs). Pure functions, no file reads.
// Every rule comes from a written rule already in the repo (named in the comment above it).
// Each check returns { pass, fails, ...counts }.
const res = fails => ({ pass: fails.length === 0, fails });

// ---------- dating-profiles.md (the profile log) ----------
// Format in the file header: `name | batch | state | note`. States are fixed. His rules (dating-quackquack.md):
// age 21-25, not listed Married. A liked profile outside those needs a FLAG in the note.
export const PROFILE_STATES = ['liked', 'skipped', 'skipped in error', 'unacted'];
export function parseProfiles(md) {
  return md.split('\n').filter(l => /^- [^|]+\|[^|]+\|[^|]+/.test(l)).map(l => {
    const p = l.slice(2).split('|').map(x => x.trim());
    return { raw: l, name: p[0], batch: p[1], state: p[2], note: p.slice(3).join('|') };
  });
}
export function checkProfiles(md) {
  const fails = [];
  const rows = parseProfiles(md);
  if (!rows.length) return { ...res(['no profile rows found']), rows: 0 };
  const seen = new Set();
  for (const r of rows) {
    if (!r.name) fails.push(`empty name: ${r.raw.slice(0, 60)}`);
    if (!/^\d+$/.test(r.batch)) fails.push(`${r.name}: batch is not a number (${r.batch})`);
    if (!PROFILE_STATES.includes(r.state)) fails.push(`${r.name}: unknown state "${r.state}"`);
    const key = `${r.name.toLowerCase()}|${r.batch}|${r.state}`;
    if (seen.has(key)) fails.push(`${r.name}: duplicate row (same batch and state)`);
    seen.add(key);
    if (r.state === 'liked') {
      if (/listed married/i.test(r.note)) fails.push(`${r.name}: liked while listed Married`);
      if (/listed (divorced|widowed)|single parent/i.test(r.note) && !/FLAG/.test(r.note)) fails.push(`${r.name}: liked but listed divorced/widowed/single parent with no FLAG`);
      const age = (r.note.match(/^(\d{2})\b/) || [])[1];
      if (age && (+age < 21 || +age > 25) && !/FLAG/.test(r.note)) fails.push(`${r.name}: liked at age ${age}, outside 21-25, with no FLAG`);
    }
  }
  // header counts: "33 profiles: 11 liked, 18 skipped, 3 skipped in error, 1 unacted"
  const h = md.match(/(\d+) profiles: (\d+) liked, (\d+) skipped, (\d+) skipped in error, (\d+) unacted/);
  const count = s => rows.filter(r => r.state === s).length;
  if (h) {
    const want = { total: +h[1], liked: +h[2], skipped: +h[3], 'skipped in error': +h[4], unacted: +h[5] };
    const got = { total: rows.length, liked: count('liked'), skipped: count('skipped'), 'skipped in error': count('skipped in error'), unacted: count('unacted') };
    for (const k of Object.keys(want)) if (want[k] !== got[k]) fails.push(`header says ${want[k]} ${k}, list has ${got[k]}`);
  }
  return { ...res(fails), rows: rows.length };
}
// Every profile marked "opener staged" must have a section in dating-openers.md (name = first word of the profile name).
export function checkStagedOpeners(profilesMd, openersMd) {
  const heads = [...openersMd.matchAll(/^## (.+)$/gm)].map(m => m[1].trim().toLowerCase());
  const fails = [];
  const staged = parseProfiles(profilesMd).filter(r => /opener staged/i.test(r.note));
  for (const r of staged) {
    const first = r.name.split(/\s+/)[0].toLowerCase();
    if (!heads.some(h => h === r.name.toLowerCase() || h.split(/\s+/)[0] === first)) fails.push(`${r.name}: marked "opener staged" but no section in dating-openers.md`);
  }
  return { ...res(fails), staged: staged.length };
}

// ---------- dating-quackquack.md (the batch log) ----------
// Table: | Batch | Date | Seen | Liked | Skipped | Notes |
const splitTop = s => { // split on commas that are not inside parentheses
  const out = []; let d = 0, cur = '';
  for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  if (cur.trim()) out.push(cur.trim());
  return out;
};
export function parseBatches(md) {
  return md.split('\n').filter(l => /^\|\s*\d+\s*\|/.test(l)).map(l => {
    const c = l.split('|').slice(1, -1).map(x => x.trim());
    return { raw: l, cols: c, n: +c[0], date: c[1] || '', seen: c[2] || '', liked: c[3] || '', skipped: c[4], notes: c[5] };
  });
}
export function checkBatches(md) {
  const rows = parseBatches(md);
  const fails = [];
  if (!rows.length) return { ...res(['no batch rows found']), rows: 0 };
  let prevN = 0, prevDate = '';
  for (const r of rows) {
    if (r.cols.length !== 6) fails.push(`batch ${r.n}: ${r.cols.length} columns, want 6`);
    if (r.n !== prevN + 1) fails.push(`batch ${r.n}: not in sequence after ${prevN}`);
    prevN = r.n;
    const d = (r.date.match(/^(\d{4}-\d\d-\d\d)/) || [])[1];
    if (!d || Number.isNaN(Date.parse(d))) fails.push(`batch ${r.n}: date "${r.date}" is not YYYY-MM-DD`);
    else { if (d < prevDate) fails.push(`batch ${r.n}: date ${d} is earlier than the batch before`); prevDate = d; }
    if (!/^\d+\b/.test(r.seen)) fails.push(`batch ${r.n}: Seen "${r.seen}" does not start with a number`);
    const liked = (r.liked.match(/^(\d+)/) || [])[1];
    if (liked === undefined) fails.push(`batch ${r.n}: Liked does not start with a count`);
    else {
      if (/^\d+\b/.test(r.seen) && +liked > parseInt(r.seen, 10)) fails.push(`batch ${r.n}: liked ${liked} is more than seen ${r.seen}`);
      const inner = (r.liked.match(/\((.*)\)/s) || [])[1];
      // Only check the name count when the cell is a plain "N (name, name, ...)" list. Cells with several groups, run times or notes are skipped.
      if (inner && !/[;:]|\bbut\b|\brun\b|\)\s*\S*\s*\(/i.test(inner) && !/\)\s*\S+.*\(/.test(r.liked)) {
        const named = splitTop(inner.replace(/\bplus\b.*$/i, '')).length;
        if (named > +liked) fails.push(`batch ${r.n}: ${named} names listed but count says ${liked}`);
      }
    }
  }
  return { ...res(fails), rows: rows.length };
}
// Batch numbers used in the profile log must exist in the batch log.
export function checkBatchCrossRef(profilesMd, batchMd) {
  const have = new Set(parseBatches(batchMd).map(b => String(b.n)));
  const bad = [...new Set(parseProfiles(profilesMd).map(p => p.batch))].filter(b => /^\d+$/.test(b) && !have.has(b));
  return res(bad.map(b => `profile log uses batch ${b}, missing from the batch log`));
}

// ---------- STRATEGY.md and WORKLOG.md ----------
// STRATEGY must keep its decided sections and the status flow must match content/README.md.
export function checkStrategy(strategyMd, contentReadmeMd) {
  const fails = [];
  for (const h of ['Positioning', 'Identity', 'Platforms', '90-day goal', 'Pipeline']) if (!new RegExp(`^## ${h}\\b`, 'm').test(strategyMd)) fails.push(`STRATEGY.md missing section "${h}"`);
  if (!/Changes need his OK/i.test(strategyMd)) fails.push('STRATEGY.md lost the "changes need his OK" line');
  if (!/status: pending|`pending`/.test(strategyMd)) fails.push('STRATEGY.md pipeline does not say drafts are pending');
  if (!/never publishes|has no\s+account access/i.test(strategyMd)) fails.push('STRATEGY.md lost the no-publishing rule');
  if (!/about \d+%/.test(strategyMd)) fails.push('STRATEGY.md has no anchor percentage');
  for (const s of ['pending', 'approved', 'queued', 'posted']) if (!contentReadmeMd.includes(s)) fails.push(`content/README.md status flow lacks "${s}"`);
  return res(fails);
}
export function checkWorklog(md, today = new Date()) {
  const fails = [];
  const entries = [...md.matchAll(/^- (\d{4}-\d\d-\d\d)[:\s]/gm)].map(m => m[1]);
  if (!entries.length) return { ...res(['no dated entries']), entries: 0 };
  const limit = new Date(today.getTime() + 36 * 3600e3).toISOString().slice(0, 10);
  let prev = '9999-99-99';
  for (const d of entries) {
    if (Number.isNaN(Date.parse(d))) fails.push(`bad date ${d}`);
    else if (d > prev) fails.push(`${d} is listed after ${prev}: the file says newest first`);
    if (d > limit) fails.push(`${d} is in the future`);
    prev = d;
  }
  for (const s of md.split('\n').filter(l => /^- /.test(l) && !/^- \d{4}-\d\d-\d\d/.test(l))) fails.push(`entry without a date: ${s.slice(0, 50)}`);
  return { ...res(fails), entries: entries.length };
}

// ---------- weekly review ----------
// SCHEDULES.md note: each morning run adds a "Week in review" part to its section on Sundays.
// briefs: [{ date, sections:[{title, body}] }]. Close-note sections are exempt.
export function isSunday(ymd) { return new Date(`${ymd}T12:00:00Z`).getUTCDay() === 0; }
export function checkWeeklyReview(briefs) {
  const fails = [];
  let units = 0;
  for (const b of briefs) {
    if (!isSunday(b.date)) continue;
    // The five morning sections only; close notes, raw radar logs and the old "Watching"/"Post-worthy" parts are exempt.
    for (const s of b.sections.filter(s => /^(world geopolitics|geopolitics|india|up \+ shikohabad|startups|content trends)/i.test(s.title) && !/raw log|close/i.test(s.title))) {
      units++;
      if (!/^### week in review/im.test(s.body)) fails.push(`${b.date}: section "${s.title.slice(0, 40)}" has no "Week in review"`);
    }
  }
  return { ...res(fails), units };
}

// ---------- wake schedule table in SCHEDULES.md ----------
// Time forms in use: "daily HH:MM", "Mon-Fri HH:MM", "Tue-Sat HH:MM", "Mon + Thu HH:MM", each followed by "(threshold N min)"; plus "daily HH:MM-HH:MM every N min (threshold M min)" for high-frequency lanes and "daily HH:MM, HH:MM, ... (threshold N min)" for multi-fire lanes.
// This checks the written schedule is well formed and does not collide. It cannot see the live wakes; that needs the scheduler.
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function parseTime(t) {
  // Interval form: "daily HH:MM-HH:MM every N min (threshold M min)" for high-frequency lanes.
  let mi = t.match(/^daily (\d{2}):(\d{2})-(\d{2}):(\d{2}) every (\d+) min \(threshold (\d+) min\)$/);
  if (mi) {
    const start = +mi[1] * 60 + +mi[2], end = +mi[3] * 60 + +mi[4], step = +mi[5];
    if (+mi[1] > 23 || +mi[3] > 23 || +mi[2] > 59 || +mi[4] > 59 || step < 1) return null;
    return { days: [0, 1, 2, 3, 4, 5, 6], interval: { start, end, step }, threshold: +mi[6] };
  }
  // Multi-fire form: "daily HH:MM, HH:MM, ... (threshold N min)".
  let mm2 = t.match(/^daily ((?:\d{2}:\d{2})(?:, \d{2}:\d{2})*) \(threshold (\d+) min\)$/);
  if (mm2) {
    const minutes = mm2[1].split(', ').map((x) => { const [h, m] = x.split(':').map(Number); return h * 60 + m; });
    if (minutes.some((v) => v > 23 * 60 + 59)) return null;
    return { days: [0, 1, 2, 3, 4, 5, 6], minutes, threshold: +mm2[2] };
  }
  const m = t.match(/^(daily|(Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:-(Mon|Tue|Wed|Thu|Fri|Sat|Sun)| \+ (Mon|Tue|Wed|Thu|Fri|Sat|Sun))?) (\d{2}):(\d{2}) \(threshold (\d+) min\)$/);
  if (!m) return null;
  const hh = +m[5], mm = +m[6];
  if (hh > 23 || mm > 59) return null;
  let days;
  if (m[1] === 'daily') days = [0, 1, 2, 3, 4, 5, 6];
  else if (m[3]) { const a = DAYS.indexOf(m[2]), b = DAYS.indexOf(m[3]); days = []; for (let i = a; ; i = (i + 1) % 7) { days.push(i); if (i === b) break; } }
  else if (m[4]) days = [DAYS.indexOf(m[2]), DAYS.indexOf(m[4])];
  else days = [DAYS.indexOf(m[2])];
  return { days, minute: hh * 60 + mm, threshold: +m[7] };
}
export function parseStandingSchedules(md) {
  const part = md.split(/^## Retired/m);
  const rows = t => t.split('\n').filter(l => /^\|/.test(l) && !/^\|[-\s|]+\|$/.test(l) && !/^\| Schedule \|/.test(l)).map(l => l.split('|').slice(1, -1).map(x => x.trim()));
  return { standing: rows(part[0]), retired: rows(part[1] || '') };
}
export function checkSchedules(md, fileExists = () => true) {
  const { standing, retired } = parseStandingSchedules(md);
  const fails = [];
  if (!standing.length) return { ...res(['no standing schedules found']), units: 1 };
  const parsed = [];
  for (const r of standing) {
    const [name, time, what, reports] = r;
    if (r.length !== 4) { fails.push(`${name}: ${r.length} columns, want 4`); continue; }
    const t = parseTime(time);
    if (!t) fails.push(`${name}: time "${time}" is not a recognised form with a threshold`);
    else parsed.push({ name, ...t });
    if (!reports) fails.push(`${name}: Reports column is empty`);
    if (!what) fails.push(`${name}: What-it-does column is empty`);
    for (const f of (what.match(/schedules\/[\w.-]+\.md|docs\/[\w./-]+\.md|scripts\/[\w./-]+\.mjs/g) || [])) if (!fileExists(f)) fails.push(`${name}: references ${f} which does not exist`);
  }
  const names = standing.map(r => r[0].toLowerCase());
  names.forEach((n, i) => { if (names.indexOf(n) !== i) fails.push(`duplicate schedule name: ${standing[i][0]}`); });
  const minutesOf = (p) => p.minutes || (p.minute !== undefined ? [p.minute] : []); // interval rows co-fire by design, skip them here
  for (let i = 0; i < parsed.length; i++) for (let j = i + 1; j < parsed.length; j++) {
    const a = parsed[i], b = parsed[j];
    if (a.days.some(d => b.days.includes(d)) && minutesOf(a).some(v => minutesOf(b).includes(v))) fails.push(`${a.name} and ${b.name} fire at the same minute on a shared day`);
  }
  for (const r of retired) if (names.includes(r[0].toLowerCase())) fails.push(`"${r[0]}" is listed as both standing and retired`);
  return { ...res(fails), units: standing.length };
}

// ---------- brief claim sourcing (depth beyond check-briefs.mjs) ----------
// Standing brief rules: every item carries an evidence tag with its named source; exact URLs, not bare homepages;
// no link shorteners; no repeated URL in one Sources list; the brief heading date matches its filename.
const URL_RE = /https?:\/\/[^\s)>\]]+/g;
const SHORT = /^https?:\/\/(bit\.ly|t\.co|tinyurl\.com|goo\.gl|ow\.ly|buff\.ly|lnkd\.in|is\.gd)\//i;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function checkBriefSourcing(md, fileDate) {
  const fails = [], warnings = [];
  const first = md.split('\n')[0] || '';
  if (fileDate) {
    const [y, mo, d] = fileDate.split('-').map(Number);
    const want = `${MONTHS[mo - 1]} ${String(d).padStart(2, '0')} ${y}`;
    if (!first.includes(want)) fails.push(`heading "${first.slice(0, 50)}" does not carry the file date (${want})`);
  }
  const tags = [...md.matchAll(/\[(confirmed|reported|developing)\b([^\]]*)\]/gi)];
  for (const t of tags) {
    const kind = t[1].toLowerCase();
    const rest = t[2].replace(/^[\s\-,:]+/, '').trim();
    if (/^[.)]/.test(md.slice(t.index + t[0].length))) continue; // a prose mention of the tag word, not a tag
    if ((kind === 'confirmed' || kind === 'reported') && rest.length < 2) fails.push(`[${kind}] with no named source: ${md.slice(t.index, t.index + 50).replace(/\n/g, ' ')}`);
  }
  for (const u of new Set(md.match(URL_RE) || [])) {
    const clean = u.replace(/[.,;:]+$/, '');
    if (SHORT.test(clean)) fails.push(`link shortener: ${clean.slice(0, 60)}`);
    let url; try { url = new URL(clean); } catch { fails.push(`unparseable URL: ${clean.slice(0, 60)}`); continue; }
    // A bare homepage is a warning, not a fail: organizer sites in the events list have no deeper page.
    if ((url.pathname === '/' || url.pathname === '') && !url.search) warnings.push(`bare homepage, not an exact URL: ${clean.slice(0, 60)}`);
    if (url.protocol === 'http:') warnings.push(`http (not https): ${clean.slice(0, 60)}`);
  }
  for (const sec of md.split(/^## /m).slice(1)) {
    const at = sec.search(/^(#{2,4}\s+|\*\*)?(added )?sources/im);
    if (at < 0) continue;
    const urls = (sec.slice(at).match(URL_RE) || []).map(u => u.replace(/[.,;:]+$/, ''));
    for (const u of new Set(urls.filter((x, i) => urls.indexOf(x) !== i))) fails.push(`URL listed twice in one Sources list: ${u.slice(0, 60)}`);
  }
  return { ...res(fails), tags: tags.length, warnings };
}

// ---------- engagement log (evals/post-engagement.csv) ----------
// Numbers are typed by him or copied from a platform screen or Postiz. Empty cell = not measured (never 0 by default).
export const ENG_HEADER = 'date_posted,platform,post_file,impressions,likes,replies,reposts_or_shares,saves,real_conversations,source,as_of';
const NUM = ['impressions', 'likes', 'replies', 'reposts_or_shares', 'saves', 'real_conversations'];
export function checkEngagement(csv, platforms, fileExists = () => true) {
  const lines = csv.trim().split('\n').filter(Boolean);
  const fails = [];
  if (lines[0] !== ENG_HEADER) return { ...res([`header must be exactly: ${ENG_HEADER}`]), rows: 0 };
  const head = lines[0].split(',');
  for (const [i, l] of lines.slice(1).entries()) {
    const c = l.split(',');
    const row = Object.fromEntries(head.map((h, k) => [h, (c[k] || '').trim()]));
    const at = `row ${i + 2}`;
    if (c.length !== head.length) fails.push(`${at}: ${c.length} columns, want ${head.length}`);
    if (!/^\d{4}-\d\d-\d\d$/.test(row.date_posted)) fails.push(`${at}: date_posted must be YYYY-MM-DD`);
    if (!platforms.includes(row.platform)) fails.push(`${at}: platform "${row.platform}" is not one of ${platforms.join('/')}`);
    if (!row.post_file || !fileExists(row.post_file)) fails.push(`${at}: post_file "${row.post_file}" does not exist`);
    for (const k of NUM) if (row[k] !== '' && !/^\d+$/.test(row[k])) fails.push(`${at}: ${k} "${row[k]}" is not a whole number`);
    if (!['him', 'platform-screen', 'postiz'].includes(row.source)) fails.push(`${at}: source must be him, platform-screen or postiz`);
    if (!/^\d{4}-\d\d-\d\d$/.test(row.as_of)) fails.push(`${at}: as_of (the day the numbers were read) must be YYYY-MM-DD`);
    else if (/^\d{4}/.test(row.date_posted) && row.as_of < row.date_posted) fails.push(`${at}: as_of is before date_posted`);
    if (NUM.every(k => row[k] === '')) fails.push(`${at}: no metric filled in`);
  }
  return { ...res(fails), rows: lines.length - 1 };
}
export function summarizeEngagement(csv) {
  const lines = csv.trim().split('\n').filter(Boolean).slice(1);
  if (!lines.length) return 'No engagement recorded yet. No averages, no rates.';
  const head = ENG_HEADER.split(',');
  const rows = lines.map(l => Object.fromEntries(l.split(',').map((v, k) => [head[k], v.trim()])));
  const by = {};
  for (const r of rows) (by[r.platform] ||= []).push(r);
  const out = [`${rows.length} post(s) recorded.`];
  for (const [p, rs] of Object.entries(by)) {
    const sum = k => rs.reduce((a, r) => a + (r[k] === '' ? 0 : +r[k]), 0);
    out.push(`  ${p}: ${rs.length} post(s), replies ${sum('replies')}, real conversations ${sum('real_conversations')}${rs.length < 10 ? ' (under 10 posts, too few to compare)' : ''}`);
  }
  out.push('Goal metric (STRATEGY.md): replies and real conversations, not impressions.');
  return out.join('\n');
}
