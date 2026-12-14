import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { clean } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

const ROLES = ['frontdesk', 'manager'];
const TEMPLATE = 'Arrivals:      Departures:      Stayovers:\n\nEvents:\n\nStaff Concerns:\n\nGuest Request:\n\nAM Summary:\n\nPM Summary:\n\nNA Summary:\n';
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));

// One day's notepad for the current hotel.
export async function GET(req) {
  const s = await requireSession(ROLES); if (s.error) return s.error;
  try {
    const date = new URL(req.url).searchParams.get('date');
    if (!isDate(date)) return fail('Pick a date.');
    const row = (await q(db().from('daily_notes').select('body,updated_by,updated_at').eq('property_id', s.property).eq('log_date', date).limit(1)))[0];
    let by = '';
    if (row?.updated_by) by = (await q(db().from('staff').select('name').eq('id', row.updated_by).limit(1)))[0]?.name || '';
    return json({ date, body: row ? row.body : TEMPLATE, by, at: row?.updated_at ? new Date(row.updated_at).getTime() : null });
  } catch (e) { console.error(e); return fail(`Could not load the daily log. ${setupHint(e)}`, 500); }
}

// Save the whole notepad for a day.
export async function PUT(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(ROLES); if (s.error) return s.error;
  try {
    const b = await req.json();
    if (!isDate(b.date)) return fail('Pick a date.');
    await q(db().from('daily_notes').upsert({ property_id: s.property, log_date: b.date, body: clean(b.body, 20000), updated_by: s.me.id, updated_at: new Date().toISOString() }, { onConflict: 'property_id,log_date' }));
    return json({ ok: true });
  } catch (e) { console.error(e); return fail(`Could not save. ${setupHint(e)}`, 500); }
}
