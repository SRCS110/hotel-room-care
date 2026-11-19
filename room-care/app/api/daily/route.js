import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { clean } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

const ROLES = ['frontdesk', 'manager'];
const SECTIONS = ['event', 'guest', 'staff', 'am', 'pm', 'na'];
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
const ms = t => (t ? new Date(t).getTime() : null);

// One day's log for the current hotel, plus upcoming days that already have notes.
export async function GET(req) {
  const s = await requireSession(ROLES); if (s.error) return s.error;
  try {
    const date = new URL(req.url).searchParams.get('date');
    if (!isDate(date)) return fail('Pick a date.');
    const today = new Date().toISOString().slice(0, 10);
    const ahead = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
    const [day, entries, staff, upcoming] = await Promise.all([
      q(db().from('daily_log_days').select('arrivals,departures,stayovers').eq('property_id', s.property).eq('log_date', date).limit(1)),
      q(db().from('daily_log_entries').select('*').eq('property_id', s.property).eq('log_date', date).order('created_at')),
      q(db().from('staff').select('id,name')),
      q(db().from('daily_log_entries').select('log_date').eq('property_id', s.property).gt('log_date', today).lte('log_date', ahead))
    ]);
    const nm = Object.fromEntries(staff.map(x => [x.id, x.name]));
    const counts = {}; upcoming.forEach(u => { counts[u.log_date] = (counts[u.log_date] || 0) + 1; });
    return json({
      date, today,
      counts: day[0] || { arrivals: null, departures: null, stayovers: null },
      entries: entries.map(e => ({ id: e.id, section: e.section, room: e.room || '', body: e.body, done: e.done,
        doneBy: e.done_by ? nm[e.done_by] || '' : '', by: nm[e.created_by] || 'Former staff', byId: e.created_by, at: ms(e.created_at) })),
      upcoming: Object.entries(counts).sort().map(([d, n]) => ({ date: d, count: n }))
    });
  } catch (e) { console.error(e); return fail(`Could not load the daily log. ${setupHint(e)}`, 500); }
}

// Add an entry to any date (today, a past day, or a future day as a reminder).
export async function POST(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(ROLES); if (s.error) return s.error;
  try {
    const b = await req.json();
    if (!isDate(b.date)) return fail('Pick a date.');
    if (!SECTIONS.includes(b.section)) return fail('Pick a section.');
    const body = clean(b.body, 2000); if (!body) return fail('Write the note first.');
    await q(db().from('daily_log_entries').insert({ property_id: s.property, log_date: b.date, section: b.section, room: clean(b.room, 20) || null, body, created_by: s.me.id }));
    return json({ ok: true });
  } catch (e) { console.error(e); return fail(`Could not save the note. ${setupHint(e)}`, 500); }
}
