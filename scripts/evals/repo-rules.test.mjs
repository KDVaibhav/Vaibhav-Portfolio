// Run: node --test scripts/evals/repo-rules.test.mjs   Known good and known bad cases for every gate in repo-rules.mjs.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import * as R from './repo-rules.mjs';
const CO = 'brr' + 'ainy';
const has = (r, s) => assert.ok(r.fails.join(' | ').includes(s), `wanted "${s}" in: ${r.fails.join(' | ')}`);
const TODAY = new Date(2026, 11, 1);

// events
const EV_GOOD = `## Upcoming (verified)\n\n### 1. Big Summit - Dec 8-9, 2026, Delhi\n[confirmed - organizer site] Details https://example.org/summit\n`;
test('events: known good passes', () => assert.equal(R.checkEvents(EV_GOOD, TODAY).pass, true));
test('events: past event fails', () => has(R.checkEvents(EV_GOOD.replace('Dec 8-9, 2026', 'Nov 3-4, 2026'), TODAY), 'past event'));
test('events: missing URL fails', () => has(R.checkEvents(EV_GOOD.replace('https://example.org/summit', 'no link'), TODAY), 'no organizer URL'));
test('events: missing tag fails', () => has(R.checkEvents(EV_GOOD.replace('[confirmed - organizer site]', ''), TODAY), 'no evidence tag'));
test('events: missing date fails', () => has(R.checkEvents(EV_GOOD.replace('Dec 8-9, 2026', 'soon'), TODAY), 'no date'));
test('events: cross-month range parses', () => assert.equal(R.checkEvents(EV_GOOD.replace('Dec 8-9, 2026', 'Dec 30-Jan 2, 2027'), TODAY).pass, true));

// reels
test('reel: concept with a new idea passes', () => assert.equal(R.checkReel('POV leg-day skit with a funny hook. Own clips cut in a new order.').pass, true));
test('reel: push-in used positively fails', () => has(R.checkReel('Use a slow push-in on each photo.'), 'push-in'));
test('reel: rejected push-in mention passes', () => assert.equal(R.checkReel('No push-in or Ken Burns, rejected on Nov 22.').pass, true));
test('reel: slideshow fails', () => has(R.checkReel('Make a slideshow of the gym photos.'), 'slideshow'));
test('reel: employer mention fails', () => has(R.checkReel('Start with "at WareIQ we ..." as the hook.'), 'work or company'));
test('reel: location fails', () => has(R.checkReel('Film near the Agra ghats.'), 'location'));
test('reel: company name fails', () => has(R.checkReel(`${CO} angle for the reel`), 'restricted company'));

// local section
test('local: policy and infra items pass', () => assert.equal(R.checkLocalSection('- [reported - Hindi daily] New highway stretch approved.').pass, true));
test('local: accident item fails', () => has(R.checkLocalSection('- [reported - x] A bus accident on the highway.'), 'accident'));
test('local: murder item fails', () => has(R.checkLocalSection('- [reported - x] Murder case in town.'), 'Murder'));

// close
const CL_GOOD = '- [confirmed - NSE] Nifty closed lower.\n### Why the market fell\n- Why: FII selling.\n### What would confirm or break\n- Confirm: more selling. Break: reversal.\n### Watch next\n- RBI Dec 4.\n';
test('close: full section passes', () => assert.equal(R.checkCloseSection(CL_GOOD).pass, true));
test('close: no why fails', () => has(R.checkCloseSection('- [confirmed - NSE] Nifty closed lower.\nWatch: RBI.\nconfirm break'), 'why'));
test('close: no confirm/break fails', () => has(R.checkCloseSection('- [confirmed - NSE] Why: FII. Watch: RBI.'), 'confirm or break'));
test('close: no watch fails', () => has(R.checkCloseSection('- [confirmed - NSE] Why: FII. Confirm or break by data.'), 'watch'));
test('close: no tags fails', () => has(R.checkCloseSection('Why: FII. Confirm or break. Watch RBI.'), 'evidence tags'));

// excluded sources
test('sources: normal URL passes', () => assert.equal(R.checkExcludedSources('https://www.reuters.com/x').pass, true));
test('sources: reddit fails', () => has(R.checkExcludedSources('see https://www.reddit.com/r/x/comments/1'), 'excluded source'));
test('sources: product hunt fails', () => has(R.checkExcludedSources('https://www.producthunt.com/posts/x'), 'excluded source'));

// achievements
const AC_GOOD = '### 2025-04 - Degree\n- what: MSc.\n- evidence: CV\n- grade: [A] approved\n- public-ok: yes\n';
test('achievements: good entry passes', () => assert.equal(R.checkAchievements(AC_GOOD).pass, true));
test('achievements: template heading skipped', () => assert.equal(R.checkAchievements('### YYYY - title\n- what: x\n').pass, true));
test('achievements: no grade fails', () => has(R.checkAchievements(AC_GOOD.replace('- grade: [A] approved\n', '')), 'grade'));
test('achievements: public yes with unverified grade fails', () => has(R.checkAchievements(AC_GOOD.replace('[A]', '[?]')), 'public-ok yes without [A]'));
test('achievements: no evidence fails', () => has(R.checkAchievements(AC_GOOD.replace('- evidence: CV\n', '')), 'evidence'));

// publish config
const PC = { minLeadHours: 12, channels: { x: { via: 'postiz', slot: '18:30', contentTypes: ['a'] } } };
test('publish: good config passes', () => assert.equal(R.checkPublishConfig(PC, ['x']).pass, true));
test('publish: bad slot fails', () => has(R.checkPublishConfig({ ...PC, channels: { x: { ...PC.channels.x, slot: '25:99' } } }, ['x']), 'slot'));
test('publish: missing folder fails', () => has(R.checkPublishConfig(PC, ['linkedin']), 'no content/x folder'));
test('publish: missing lead hours fails', () => has(R.checkPublishConfig({ channels: {} }), 'minLeadHours'));
test('publish: manual channel with no slot passes', () => assert.equal(R.checkPublishConfig({ minLeadHours: 1, channels: { p: { via: 'manual', slot: null, contentTypes: ['a'] } } }).pass, true));

// draft meta
const DM = '---\nstatus: pending\nplatform: x\ntopic: tech\ncreated: 2026-11-01\n---\nBody\n';
test('draftmeta: good passes', () => assert.equal(R.checkDraftMeta('x', DM).pass, true));
test('draftmeta: wrong folder fails', () => has(R.checkDraftMeta('linkedin', DM), 'does not match'));
test('draftmeta: bad date fails', () => has(R.checkDraftMeta('x', DM.replace('2026-11-01', '2026-13-45')), 'created'));
test('draftmeta: no topic fails', () => has(R.checkDraftMeta('x', DM.replace('topic: tech\n', '')), 'topic'));

// brand leak
test('brand: clean files pass', () => assert.equal(R.checkBrandLeak([['a.md', 'hello']]).pass, true));
test('brand: leak fails', () => has(R.checkBrandLeak([['a.md', `we at ${CO}`]]), 'a.md'));

// links
test('links: resolving link passes', () => assert.equal(R.checkLinks('[a](b.md)', '.', () => true).pass, true));
test('links: broken link fails', () => has(R.checkLinks('[a](nope.md)', '.', () => false), 'broken link'));
test('links: external and anchors ignored', () => assert.equal(R.checkLinks('[a](https://x.y) [b](#top)', '.', () => false).pass, true));

// trends metric
test('trends: counts bullets with URLs', () => assert.deepEqual(R.trendsEvidenceRate('- a https://x.y\n- b\ntext'), { total: 2, withUrl: 1 }));

// dating logs and JEE metric
test('profiles: good lines pass', () => assert.equal(R.checkProfiles('- Anna | 2 | liked | note\n- Bo | 3 | skipped in error | x').pass, true));
test('profiles: unknown state fails', () => has(R.checkProfiles('- Anna | 2 | maybe | note'), 'unknown state'));
test('profiles: bad batch fails', () => has(R.checkProfiles('- Anna | two | liked | note'), 'bad batch'));
test('batchlog: good row passes', () => assert.equal(R.checkBatchLog('| 1 | 2026-11-25 | 8 | 3 (a, b, c) | 5 | |').pass, true));
test('batchlog: liked above seen fails', () => has(R.checkBatchLog('| 1 | 2026-11-25 | 2 | 5 (a) | 0 | |'), 'exceeds'));
test('batchlog: bad date fails', () => has(R.checkBatchLog('| 1 | 25-11-2026 | 2 | 1 (a) | 1 | |'), 'bad date'));
test('jee: days since last', () => assert.equal(R.daysSinceLast(['2026-11-20', '2026-11-25'], new Date(2026, 10, 30)), 5));
test('jee: none returns null', () => assert.equal(R.daysSinceLast([], new Date()), null));
