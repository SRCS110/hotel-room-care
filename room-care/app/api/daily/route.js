import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { cleanHtml } from '@/lib/richtext';
import { DAILY_SECTIONS } from '@/lib/constants';
import { nightCounts } from '@/lib/nights';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

const ROLES = ['frontdesk', 'manager'];
const COUNTS = ['arrivals', 'departures', 'inhouse', 'stayovers']; // stayovers: older days only
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
const num = v => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? '' : String(Math.max(0, Math.min(9999, Math.round(Number(v))))));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// One day's log: counts plus a formatted note per section. Stored as JSON in daily_notes.body.
function tidy(doc) {
  const counts = {}, sections = {}, old = doc?.sections || {};
  // Events and Staff Concerns were merged into one Notes box: carry older entries over.
  if (old.notes === undefined && (old.events || old.staff)) doc.sections = { ...old, notes: [old.events, old.staff].filter(Boolean).join('<br>') };
  COUNTS.forEach(k => { counts[k] = num(doc?.counts?.[k]); });
  DAILY_SECTIONS.forEach(s => { sections[s.key] = cleanHtml(doc?.sections?.[s.key]); });
  return { counts, sections };
}
function parse(body) {
  if (!body) return tidy({});
  try { return tidy(JSON.parse(body)); }
  catch {
    // Older plain-text notes: drop the old heading template, keep anything someone actually wrote.
    const blank = !String(body).replace(/(Arrivals|Departures|Stayovers|Events|Staff Concerns|Guest Request|AM Summary|PM Summary|NA Summary):/g, '').trim();
    return tidy(blank ? {} : { sections: { [DAILY_SECTIONS[0].key]: esc(body).replace(/\n/g, '<br>') } });
  }
}

export async function GET(req) {
  const s = await requireSession(ROLES); if (s.error) return s.error;
  try {
    const date = new URL(req.url).searchParams.get('date');
    if (!isDate(date)) return fail('Pick a date.');
    const row = (await q(db().from('daily_notes').select('body,updated_by,updated_at').eq('property_id', s.property).eq('log_date', date).limit(1)))[0];
    let by = '';
    if (row?.updated_by) by = (await q(db().from('staff').select('name').eq('id', row.updated_by).limit(1)))[0]?.name || '';
    // The forecast fills all three. Without one, Room Status fills departures and in house. Anything typed in the log wins.
    const n = (await nightCounts(s.property, date, date))[date], f = n?.forecast, r = n?.roomStatus;
    return json({ date, auto: { arrivals: f?.arrivals ?? null, departures: f?.departures ?? r?.departures ?? null, inhouse: f?.occupied ?? r?.occupied ?? null }, doc: parse(row?.body), by, at: row?.updated_at ? new Date(row.updated_at).getTime() : null });
  } catch (e) { console.error(e); return fail(`Could not load the daily log. ${setupHint(e)}`, 500); }
}

export async function PUT(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(ROLES); if (s.error) return s.error;
  try {
    const b = await req.json();
    if (!isDate(b.date)) return fail('Pick a date.');
    await q(db().from('daily_notes').upsert({ property_id: s.property, log_date: b.date, body: JSON.stringify(tidy(b.doc)), updated_by: s.me.id, updated_at: new Date().toISOString() }, { onConflict: 'property_id,log_date' }));
    return json({ ok: true });
  } catch (e) { console.error(e); return fail(`Could not save. ${setupHint(e)}`, 500); }
}
