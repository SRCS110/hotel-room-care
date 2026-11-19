import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { clean } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

const n = v => (v === '' || v === null || v === undefined ? null : Math.max(0, Math.min(9999, Math.round(Number(v)) || 0)));

// Arrivals / departures / stayovers for one day.
export async function POST(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['frontdesk', 'manager']); if (s.error) return s.error;
  try {
    const b = await req.json();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.date || ''))) return fail('Pick a date.');
    await q(db().from('daily_log_days').upsert({ property_id: s.property, log_date: b.date, arrivals: n(b.arrivals), departures: n(b.departures), stayovers: n(b.stayovers), updated_by: s.me.id, updated_at: new Date().toISOString() }, { onConflict: 'property_id,log_date' }));
    return json({ ok: true });
  } catch (e) { console.error(e); return fail(`Could not save the counts. ${setupHint(e)}`, 500); }
}
