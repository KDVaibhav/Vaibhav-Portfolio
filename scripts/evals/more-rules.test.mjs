// Run: node --test scripts/evals/more-rules.test.mjs   Known good and known bad cases for every gate in more-rules.mjs.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import * as M from './more-rules.mjs';
const has = (r, s) => assert.ok(r.fails.join(' | ').includes(s), `wanted "${s}" in: ${r.fails.join(' | ')}`);
const ok = r => assert.equal(r.pass, true, r.fails.join(' | '));

// profiles
const P_GOOD = '- Nidhi | 3 | liked | 25, night auto ride\n- Mufsari | 1 | skipped | he said a good skip\n- Kitten | 1 | skipped | no face\n';
test('profiles: known good passes', () => ok(M.checkProfiles(P_GOOD)));
test('profiles: unknown state fails', () => has(M.checkProfiles('- A | 1 | maybe | x\n'), 'unknown state'));
test('profiles: non-numeric batch fails', () => has(M.checkProfiles('- A | one | liked | 23\n'), 'batch is not a number'));
test('profiles: liked while Married fails', () => has(M.checkProfiles('- A | 1 | liked | 23, listed Married\n'), 'liked while listed Married'));
test('profiles: divorced without FLAG fails', () => has(M.checkProfiles('- A | 1 | liked | 23, listed Divorced\n'), 'no FLAG'));
test('profiles: divorced with FLAG passes', () => ok(M.checkProfiles('- A | 1 | liked | 23, FLAG: listed Divorced\n')));
test('profiles: age 26 without FLAG fails', () => has(M.checkProfiles('- A | 1 | liked | 26, Bangalore\n'), 'outside 21-25'));
test('profiles: age 26 with FLAG passes', () => ok(M.checkProfiles('- A | 1 | liked | 26, FLAG: outside 21-25\n')));
test('profiles: skipped Married is fine', () => ok(M.checkProfiles('- A | 1 | skipped | listed Married\n')));
test('profiles: duplicate row fails', () => has(M.checkProfiles('- A | 1 | liked | 23\n- A | 1 | liked | 23\n'), 'duplicate'));
test('profiles: same name in another batch is not a duplicate', () => ok(M.checkProfiles('- A | 1 | skipped | x\n- A | 2 | liked | 23\n')));
test('profiles: header count mismatch fails', () => has(M.checkProfiles('2 profiles: 2 liked, 0 skipped, 0 skipped in error, 0 unacted\n- A | 1 | liked | 23\n'), 'header says 2 total'));
test('profiles: header count match passes', () => ok(M.checkProfiles('1 profiles: 1 liked, 0 skipped, 0 skipped in error, 0 unacted\n- A | 1 | liked | 23\n')));
test('profiles: empty file fails', () => has(M.checkProfiles('nothing here'), 'no profile rows'));

// staged openers
test('staged: opener section present passes', () => ok(M.checkStagedOpeners('- Nikita | 5 | liked | opener staged\n', '## Nikita\n- opener: Hey Nikita\n')));
test('staged: missing opener section fails', () => has(M.checkStagedOpeners('- Nikita | 5 | liked | opener staged\n', '## Dari\n'), 'no section'));
test('staged: first-name match passes', () => ok(M.checkStagedOpeners('- Riya 23 | 5 | liked | opener staged\n', '## Riya\n')));
test('staged: profile without staged note needs nothing', () => ok(M.checkStagedOpeners('- A | 1 | liked | no opener\n', '')));

// batches
const B = rows => `| Batch | Date | Seen | Liked | Skipped | Notes |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
const B1 = '| 1 | 2026-11-25 | 8 | 3 (A, B, C) | 5 | note |';
const B2 = '| 2 | 2026-11-25 | 10 | 2 (D, E) | 8 | |';
test('batches: known good passes', () => ok(M.checkBatches(B([B1, B2]))));
test('batches: gap in sequence fails', () => has(M.checkBatches(B([B1, B2.replace('| 2 |', '| 3 |')])), 'not in sequence'));
test('batches: bad date fails', () => has(M.checkBatches(B([B1.replace('2026-11-25', '25 Nov')])), 'not YYYY-MM-DD'));
test('batches: date going backwards fails', () => has(M.checkBatches(B([B1, B2.replace('2026-11-25', '2026-11-24')])), 'earlier than the batch before'));
test('batches: liked more than seen fails', () => has(M.checkBatches(B([B1.replace('| 8 |', '| 2 |')])), 'more than seen'));
test('batches: more names than the count fails', () => has(M.checkBatches(B([B1.replace('3 (A, B, C)', '2 (A, B, C)')])), '3 names listed'));
test('batches: "plus N more" is not counted as names', () => ok(M.checkBatches(B([B1.replace('3 (A, B, C)', '5 (A, B, C) plus about 2 more')]))));
test('batches: seen with a note after the number passes', () => ok(M.checkBatches(B([B1.replace('| 8 |', '| 8 (liked plus skipped) |')]))));
test('batches: missing column fails', () => has(M.checkBatches(B(['| 1 | 2026-11-25 | 8 | 3 (A, B, C) | 5 |'])), 'columns'));
test('batchref: profile batch missing from log fails', () => has(M.checkBatchCrossRef('- A | 9 | liked | 23\n', B([B1])), 'batch 9'));
test('batchref: matching batch passes', () => ok(M.checkBatchCrossRef('- A | 1 | liked | 23\n', B([B1]))));

// strategy and worklog
const S_GOOD = '# Strategy\nChanges need his OK.\n## Positioning\nabout 65%\n## Identity\n## Platforms\n## 90-day goal\n## Pipeline\nEvery draft is `status: pending`. Instinct never publishes.\n';
const C_GOOD = 'Status flow `pending` -> `approved` -> `queued` -> `posted`';
test('strategy: known good passes', () => ok(M.checkStrategy(S_GOOD, C_GOOD)));
test('strategy: missing section fails', () => has(M.checkStrategy(S_GOOD.replace('## Identity\n', ''), C_GOOD), 'Identity'));
test('strategy: lost approval line fails', () => has(M.checkStrategy(S_GOOD.replace('Changes need his OK.', ''), C_GOOD), 'his OK'));
test('strategy: lost no-publish rule fails', () => has(M.checkStrategy(S_GOOD.replace('Instinct never publishes.', ''), C_GOOD), 'no-publishing'));
test('strategy: status flow drift fails', () => has(M.checkStrategy(S_GOOD, C_GOOD.replace('queued', 'sent')), 'queued'));
const TODAY = new Date('2026-12-01T12:00:00Z');
test('worklog: newest first passes', () => ok(M.checkWorklog('- 2026-11-02: b\n- 2026-10-21: a\n', TODAY)));
test('worklog: out of order fails', () => has(M.checkWorklog('- 2026-10-21: a\n- 2026-11-02: b\n', TODAY), 'newest first'));
test('worklog: future date fails', () => has(M.checkWorklog('- 2026-12-25: a\n', TODAY), 'future'));
test('worklog: undated bullet fails', () => has(M.checkWorklog('- 2026-11-02: b\n- stray note\n', TODAY), 'without a date'));

// weekly review (2026-11-29 is a Sunday, 2026-12-01 is a Tuesday)
const SEC = (t, wk) => ({ title: t, body: `${t}\n### Today\n- x\n${wk ? '### Week in review (Mon - Sun)\n- y\n' : ''}` });
test('weekly: Sunday with review in every morning section passes', () => ok(M.checkWeeklyReview([{ date: '2026-11-29', sections: [SEC('World geopolitics (06:25 run)', 1), SEC('India national (06:55 run)', 1)] }])));
test('weekly: Sunday section without review fails', () => has(M.checkWeeklyReview([{ date: '2026-11-29', sections: [SEC('World geopolitics (06:25 run)', 1), SEC('India national (06:55 run)', 0)] }]), 'India national'));
test('weekly: weekday needs no review', () => ok(M.checkWeeklyReview([{ date: '2026-12-01', sections: [SEC('World geopolitics', 0)] }])));
test('weekly: close notes and raw logs exempt', () => ok(M.checkWeeklyReview([{ date: '2026-11-29', sections: [SEC('India close note', 0), SEC('Content trends - radar raw log (05:30)', 0)] }])));
test('weekly: isSunday is right', () => { assert.equal(M.isSunday('2026-11-29'), true); assert.equal(M.isSunday('2026-12-01'), false); });

// schedules
const T = rows => `## Standing\n\n| Schedule | Time (IST) | What it does | Reports |\n|---|---|---|---|\n${rows.join('\n')}\n\n## Retired\n\n| Schedule | Was | Why retired |\n|---|---|---|\n| Old one | daily 08:00 | no |\n`;
const R1 = '| Geo | daily 07:00 (threshold 0 min) | does things | Highlights |';
const R2 = '| India | daily 07:30 (threshold 0 min) | does things | Highlights |';
test('schedules: known good passes', () => ok(M.checkSchedules(T([R1, R2]))));
test('schedules: time without threshold fails', () => has(M.checkSchedules(T([R1.replace(' (threshold 0 min)', '')])), 'not a recognised form'));
test('schedules: 25:00 fails', () => has(M.checkSchedules(T([R1.replace('07:00', '25:00')])), 'not a recognised form'));
test('schedules: same minute same day clashes', () => has(M.checkSchedules(T([R1, R2.replace('07:30', '07:00')])), 'same minute'));
test('schedules: same minute on different days is fine', () => ok(M.checkSchedules(T([R1.replace('daily', 'Mon-Fri'), R2.replace('daily', 'Sat').replace('07:30', '07:00')]))));
test('schedules: Mon + Thu parses', () => assert.deepEqual(M.parseTime('Mon + Thu 11:00 (threshold 10 min)').days, [1, 4]));
test('schedules: Tue-Sat parses', () => assert.deepEqual(M.parseTime('Tue-Sat 02:30 (threshold 0 min)').days, [2, 3, 4, 5, 6]));
test('schedules: empty Reports fails', () => has(M.checkSchedules(T([R1.replace('Highlights', '')])), 'Reports column is empty'));
test('schedules: missing referenced file fails', () => has(M.checkSchedules(T([R1.replace('does things', 'see schedules/x.md')]), () => false), 'does not exist'));
test('schedules: duplicate name fails', () => has(M.checkSchedules(T([R1, R1.replace('07:00', '08:00')])), 'duplicate schedule name'));
test('schedules: standing and retired both fails', () => has(M.checkSchedules(T(['| Old one | daily 06:00 (threshold 0 min) | x | y |'])), 'both standing and retired'));

// brief sourcing
const BR = '# Daily brief - Tue Dec 01 2026\n\n## Geo\n### A\n- [confirmed - Reuters, Dec 1] Thing https://www.reuters.com/world/a-story-123\n\n### Sources\n- https://www.reuters.com/world/a-story-123\n';
test('sourcing: known good passes', () => ok(M.checkBriefSourcing(BR, '2026-12-01')));
test('sourcing: bare confirmed tag fails', () => has(M.checkBriefSourcing(BR.replace('[confirmed - Reuters, Dec 1]', '[confirmed]'), '2026-12-01'), 'no named source'));
test('sourcing: bare reported tag fails', () => has(M.checkBriefSourcing(BR.replace('[confirmed - Reuters, Dec 1]', '[reported]'), '2026-12-01'), 'no named source'));
test('sourcing: developing without a source is allowed', () => ok(M.checkBriefSourcing(BR.replace('[confirmed - Reuters, Dec 1]', '[developing]'), '2026-12-01')));
test('sourcing: prose mention of the tag word is not a tag', () => ok(M.checkBriefSourcing(BR + '\nRule: use [confirmed]. Also [reported]).\n', '2026-12-01')));
test('sourcing: short source name like AP passes', () => ok(M.checkBriefSourcing(BR.replace('Reuters, Dec 1', 'AP'), '2026-12-01')));
test('sourcing: link shortener fails', () => has(M.checkBriefSourcing(BR.replace('https://www.reuters.com/world/a-story-123\n\n', 'https://bit.ly/abc123\n\n'), '2026-12-01'), 'shortener'));
test('sourcing: bare homepage is a warning, not a fail', () => { const r = M.checkBriefSourcing(BR + '\n- Event https://example.org/\n', '2026-12-01'); ok(r); assert.ok(r.warnings.some(w => w.includes('bare homepage'))); });
test('sourcing: URL twice in one Sources list fails', () => has(M.checkBriefSourcing(BR + '- https://www.reuters.com/world/a-story-123\n', '2026-12-01'), 'twice'));
test('sourcing: wrong heading date fails', () => has(M.checkBriefSourcing(BR, '2026-12-02'), 'file date'));

// engagement log
const H = M.ENG_HEADER;
const E1 = '2026-11-20,x,content/x/a.md,1200,30,4,2,1,1,him,2026-11-27';
const here = f => f === 'content/x/a.md';
test('engagement: header only passes (no data yet)', () => ok(M.checkEngagement(H + '\n', ['x'], here)));
test('engagement: known good row passes', () => ok(M.checkEngagement(`${H}\n${E1}\n`, ['x'], here)));
test('engagement: wrong header fails', () => has(M.checkEngagement('a,b\n', ['x'], here), 'header must be'));
test('engagement: unknown platform fails', () => has(M.checkEngagement(`${H}\n${E1.replace(',x,', ',tiktok,')}\n`, ['x'], here), 'platform'));
test('engagement: missing post file fails', () => has(M.checkEngagement(`${H}\n${E1.replace('a.md', 'zz.md')}\n`, ['x'], here), 'does not exist'));
test('engagement: non-number metric fails', () => has(M.checkEngagement(`${H}\n${E1.replace('1200', '1.2k')}\n`, ['x'], here), 'whole number'));
test('engagement: empty metric cell is allowed (not measured)', () => ok(M.checkEngagement(`${H}\n${E1.replace('1200,30', ',30')}\n`, ['x'], here)));
test('engagement: all metrics empty fails', () => has(M.checkEngagement(`${H}\n2026-11-20,x,content/x/a.md,,,,,,,him,2026-11-27\n`, ['x'], here), 'no metric'));
test('engagement: unknown source fails', () => has(M.checkEngagement(`${H}\n${E1.replace(',him,', ',guess,')}\n`, ['x'], here), 'source must be'));
test('engagement: as_of before posting fails', () => has(M.checkEngagement(`${H}\n${E1.replace('2026-11-27', '2026-11-01')}\n`, ['x'], here), 'before date_posted'));
test('engagement: bad date fails', () => has(M.checkEngagement(`${H}\n${E1.replace('2026-11-20', 'Nov 20')}\n`, ['x'], here), 'date_posted'));
test('engagement: summary says no data when empty', () => assert.match(M.summarizeEngagement(H + '\n'), /No engagement recorded/));
test('engagement: summary sums replies and flags small samples', () => { const s = M.summarizeEngagement(`${H}\n${E1}\n`); assert.match(s, /replies 4/); assert.match(s, /too few/); });
