import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { clean } from '@/lib/data';
import { nightCounts } from '@/lib/nights';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
const num = (v, max = 99999) => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? null : Math.max(0, Math.min(max, Number(v))));

// Managers only: linen items and one week's sheet (weeks start on Friday).
export async function GET(req) {
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const week = new URL(req.url).searchParams.get('week');
    if (!isDate(week)) return fail('Pick a week.');
    const from = new Date(`${week}T12:00:00Z`), shift = n => new Date(from.getTime() + n * 864e5).toISOString().slice(0, 10);
    const [items, rows, recent, rooms, occ, sold] = await Promise.all([
      q(db().from('linen_items').select('id,name,par,unit_price,bundle_size,sort,active').eq('property_id', s.property).order('sort')),
      q(db().from('linen_weeks').select('*').eq('property_id', s.property).eq('week_start', week).limit(1)),
      q(db().from('linen_weeks').select('week_start').eq('property_id', s.property).order('week_start', { ascending: false }).limit(60)),
      q(db().from('rooms').select('id').eq('property_id', s.property).eq('kind', 'room')),
      nightCounts(s.property, shift(-3), shift(6)),
      q(db().from('pace_daily_rooms').select('stay_date,rooms').eq('hotel_id', s.property).gte('stay_date', shift(-3)).lte('stay_date', shift(6))).catch(() => [])
    ]);
    const w = rows[0];
    // Linen runs on the forecast. Past nights it never covered use the rooms sold that night; everything else stays blank.
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }), all = rooms.length, nights = {};
    for (const d of sold) if (d.stay_date < today) nights[d.stay_date] = { booked: d.rooms, available: Math.max(0, all - d.rooms), arrivals: null, departures: null };
    for (const [k, { forecast: f, books: b }] of Object.entries(occ)) {
      if (f) nights[k] = { booked: f.occupied, available: Math.max(0, all - f.occupied), arrivals: f.arrivals, departures: f.departures, forecast: true };
      else if (k < today && b.booked !== null) nights[k] = { ...b, arrivals: null, departures: null };
    }
    return json({
      week, roomCount: rooms.length,
      items: items.map(i => ({ id: i.id, name: i.name, par: Number(i.par), price: Number(i.unit_price), bundle: i.bundle_size, active: i.active })),
      sheet: w ? { days: w.days, preDays: w.pre_days, onHand: w.on_hand, orderQty: w.order_qty, notes: w.notes || '', pars: w.pars || {}, updatedAt: new Date(w.updated_at).getTime() } : null,
      occ: nights,
      recent: recent.map(r => r.week_start)
    });
  } catch (e) { console.error(e); return fail(`Could not load linen. ${setupHint(e)}`, 500); }
}

// Save one week.
export async function PUT(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const b = await req.json();
    if (!isDate(b.week)) return fail('Pick a week.');
    const day = d => ({ rooms_to_sell: num(d?.rooms_to_sell, 999), departures: num(d?.departures, 999), pickup: num(d?.pickup, 999) });
    const map = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => /^\d+$/.test(k)).map(([k, v]) => [k, num(v)]).filter(([, v]) => v !== null));
    await q(db().from('linen_weeks').upsert({
      property_id: s.property, week_start: b.week,
      days: Array.from({ length: 7 }, (_, i) => day((b.days || [])[i])),
      pre_days: (Array.isArray(b.preDays) ? b.preDays : []).slice(0, 3).map(d => ({ departures: num(d?.departures, 999) })),
      on_hand: map(b.onHand), order_qty: map(b.orderQty), pars: map(b.pars), notes: clean(b.notes, 2000) || null,
      updated_by: s.me.id, updated_at: new Date().toISOString()
    }, { onConflict: 'property_id,week_start' }));
    return json({ ok: true });
  } catch (e) { console.error(e); return fail(`Could not save the week. ${setupHint(e)}`, 500); }
}
