import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { applyActuals } from '@/lib/pace/actuals';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// Pace tracker data: revenue for both hotels. Managers only, checked on every request.
const PATH = /^(snapshots\/(arthouse|hotele)_\d{4}-\d\d-\d\d|(lastyear|finals|settings)\/(arthouse|hotele)|calendar\/(2027|tripleseat|groups|occ_(arthouse|hotele)))$/;
const hint = e => (/pace_/.test(String(e?.message)) && /could not find|does not exist|schema cache/i.test(e.message)
  ? 'The pace tables are missing. Run supabase/migrations/009_pace_tracker.sql in the Supabase SQL Editor.' : setupHint(e));

export async function GET() {
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const [doc, actuals] = await Promise.all([
      q(db().rpc('pace_read')),
      q(db().from('pace_actuals').select('hotel_id,stay_date,rooms,revenue').gte('stay_date', '2027-01-01').lte('stay_date', '2027-12-31').limit(1000)).catch(e => { console.error('pace_actuals', e.message); return []; })
    ]);
    return json(applyActuals(doc, actuals));
  }
  catch (e) { console.error(e); return fail(`Could not load the pace tracker. ${hint(e)}`, 500); }
}

export async function POST(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const b = await req.json().catch(() => null);
    if (!PATH.test(b?.path || '')) return fail('Unknown record.');
    if (b.op === 'set' && b.doc && typeof b.doc === 'object') await q(db().rpc('pace_save', { p_path: b.path, p_doc: b.doc }));
    else if (b.op === 'delete') await q(db().rpc('pace_remove', { p_path: b.path }));
    else return fail('Unknown request.');
    return json({ ok: true });
  } catch (e) { console.error(e); return fail(`Could not save. ${hint(e)}`, 500); }
}
