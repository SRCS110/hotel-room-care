import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { importForecast, importManagerReport } from '@/lib/importForecast';
import { isManagerReport } from '@/lib/managerReport';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// Managers upload a Stayntouch Forecast or Manager Daily Report CSV by hand. The file decides the hotel.
export async function POST(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const b = await req.json();
    if (typeof b.text !== 'string' || b.text.length > 200000) return fail('Choose a Forecast CSV.');
    const now = new Date().toISOString(), r = isManagerReport(b.text) ? await importManagerReport(b.text, now) : await importForecast(b.text, now, String(b.name || '').slice(0, 120));
    const p = (await q(db().from('properties').select('name').eq('id', r.property).limit(1)))[0];
    const day = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return json({ ok: true, property: r.property, message: `${p?.name || r.property}: ${r.from === r.to ? `${day(r.from)} loaded` : `forecast loaded for ${day(r.from)} to ${day(r.to)}${r.kept ? `. ${r.kept} past day${r.kept === 1 ? '' : 's'} already final, left as is` : ''}`}` });
  } catch (e) {
    if (e.held) return fail(e.message);
    console.error(e); return fail(`Could not load the forecast. ${setupHint(e)}`, 500);
  }
}
