// Pass/fail rules for dating openers. Source of the rules: docs/me/dating-quackquack.md
// ("Opener lanes and self-check") and his Dec 1 rule that openers need more than one photo seen.
const LOOKS = /\b(beautiful|gorgeous|hot|sexy|cute|pretty|stunning|handsome|hottie|babe|baby|jaan|figure|body|calm smile|lovely smile|great smile|nice smile|eyes are)\b/i;
const PET = /\b(babe|baby|jaan|sweetheart|darling|honey|cutie)\b/i;

export function words(text) { return text.trim().split(/\s+/).filter(Boolean); }

export function checkOpener({ name, opener, basis = '', status = '' }) {
  const fails = [];
  const text = (opener || '').trim();
  if (!text) return { pass: false, fails: ['empty opener'] };
  const first = name ? name.replace(/\s+\d.*$/, '').replace(/\s*\(.*\)$/, '').split(/\s+/)[0] : '';
  if (words(text).length > 25) fails.push('over 25 words');
  if ((text.match(/\?/g) || []).length !== 1) fails.push('must have exactly one question');
  if (!/^hey\s+\S+/i.test(text) || /^hey[,.!\s]*$/i.test(text)) fails.push('must start "Hey <Name>"');
  else if (first && !new RegExp(`^hey\\s+${first}\\b`, 'i').test(text)) fails.push('opener name does not match profile name');
  if (LOOKS.test(text)) fails.push('compliment on looks or a pet name (banned)');
  if (PET.test(text)) fails.push('pet name (banned)');
  if (/[\u2014\u2013]/.test(text)) fails.push('dash character (house style)');
  if (/\b(sex|sexy|nude|bed)\b/i.test(text)) fails.push('sexual content (banned)');
  // Photo rule (his Dec 1 rule): a basis that says one photo seen or unknown is a warning-level fail
  const needsMore = /photo count unknown|one photo seen|guess from one photo/i.test(basis);
  const warnings = needsMore ? ['basis says only one photo seen: openers need more than one photo seen (his Dec 1 rule)'] : [];
  return { pass: fails.length === 0, fails, warnings };
}

export function parseOpenersDoc(md) {
  const out = [];
  for (const block of md.split(/^## /m).slice(1)) {
    const name = block.split('\n')[0].trim();
    const f = k => (block.match(new RegExp(`^- ${k}:\\s*(.*)$`, 'm')) || [])[1] || '';
    const opener = f('opener');
    if (opener) out.push({ name, opener, basis: f('basis'), status: f('status') });
  }
  return out;
}
