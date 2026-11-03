import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, newSessionToken, setSessionCookie, sameOrigin } from '@/lib/session';
import { getProperty } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// Managers can switch to any hotel. Maintenance and Housekeeping can switch only to hotels a manager has given them access to.
export async function POST(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['manager', 'maintenance', 'housekeeping']); if (s.error) return s.error;
  try {
    const { property } = await req.json();
    const p = await getProperty(property);
    if (!p) return fail('Unknown hotel.', 404);
    if (s.me.portal === 'manager') {
      return setSessionCookie(json({ ok: true, property: p.name }), await newSessionToken(s.me, p.id));
    }
    // Staff: only hotels where a manager has given this person an active login.
    const rows = await q(db().from('staff').select('id').eq('property_id', p.id).eq('portal', s.me.portal).eq('name', s.me.name).eq('active', true).limit(1));
    const target = rows[0];
    if (!target) return fail(`You don't have access to ${p.name}. Ask a manager.`, 403);
    return setSessionCookie(json({ ok: true, property: p.name }), await newSessionToken({ id: target.id }, p.id));
  } catch (e) { console.error(e); return fail(`Could not switch hotels. ${setupHint(e)}`, 500); }
}
