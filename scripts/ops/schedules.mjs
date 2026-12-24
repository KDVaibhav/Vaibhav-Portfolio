// Reads the lane list from SCHEDULES.md (the one index of cadences) so the run ledger
// never keeps a second copy of it. Lanes that run but are deliberately not in
// SCHEDULES.md live in ops/extra-lanes.json.
export const slug = (s) => s.toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const DAYS = [
    [/mon-fri/, [1, 2, 3, 4, 5]], [/tue-sat/, [2, 3, 4, 5, 6]], [/mon\s*\+\s*thu/, [1, 4]],
    [/sundays?/, [0]], [/mondays?/, [1]],
];

export function laneFrom(rawName, cadence) {
    const name = rawName.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*~`]/g, '').trim();
    const c = (cadence || '').toLowerCase();
    const base = { lane: slug(name), name, cadence: (cadence || '').trim() };
    if (/paused|retired|stopped/.test(c)) return { ...base, state: 'paused' };
    if (/hourly|every hour/.test(c)) return { ...base, state: 'active', time: '23:55', days: null, rollup: true };
    const t = c.match(/(\d{1,2}):(\d{2})/);
    let days = null;
    if (!/daily/.test(c)) for (const [re, d] of DAYS) if (re.test(c)) { days = d; break; }
    return { ...base, state: 'active', time: t ? `${t[1].padStart(2, '0')}:${t[2]}` : null, days };
}

export function parseSchedules(md) {
    const lanes = [];
    let inTable = false;
    let ok = false;
    for (const raw of md.split('\n')) {
        const line = raw.trim();
        if (!line.startsWith('|')) { inTable = false; ok = false; continue; }
        const cells = line.replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
        if (!inTable) { inTable = true; ok = /^schedule$/i.test(cells[0]) && /cadence|time/i.test(cells[1] || ''); continue; }
        if (!ok || /^:?-{2,}/.test(cells[0]) || cells[0].startsWith('~~')) continue;
        lanes.push(laneFrom(cells[0], cells[1]));
    }
    return lanes;
}

export const weekday = (date) => { const [y, m, d] = date.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
export const dueToday = (lane, date) => lane.state === 'active' && (!lane.days || lane.days.includes(weekday(date)));
