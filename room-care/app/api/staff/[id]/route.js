import bcrypt from 'bcryptjs';
import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { isPin } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// Managers reset a PIN, turn a login on/off, or give/remove access to the other hotel.
export async function PATCH(req, { params }) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const id = Number(params.id);
    const rows = await q(db().from('staff').select('id,name,portal,property_id').eq('id', id).limit(1));
    const x = rows[0];
    if (!x || x.property_id !== s.property) return fail('Staff member not found.', 404);
    const b = await req.json();
    if (b.pin !== undefined) {
      if (!isPin(b.pin)) return fail('PIN must be exactly 4 digits.');
      // Same person at both hotels shares one PIN.
      await q(db().from('staff').update({ pin_hash: await bcrypt.hash(String(b.pin), 10), failed_attempts: 0, locked_until: null }).eq('name', x.name).eq('portal', x.portal));
      return json({ ok: true, message: `PIN reset for ${x.name}` });
    }
    if (b.hotel && typeof b.access === 'boolean') {
      if (x.portal === 'manager') return fail('Managers can already see every hotel.');
      if (b.hotel === x.property_id) return fail('Use Turn off to remove access to this hotel.');
      const ph = await q(db().from('properties').select('id,name').eq('id', b.hotel).limit(1));
      if (!ph[0]) return fail('Unknown hotel.', 404);
      const sib = (await q(db().from('staff').select('id,active').eq('property_id', b.hotel).eq('portal', x.portal).eq('name', x.name).limit(1)))[0];
      if (b.access) {
        if (sib) await q(db().from('staff').update({ active: true }).eq('id', sib.id));
        else {
          const mine = await q(db().from('staff').select('pin_hash').eq('id', x.id).limit(1));
          await q(db().from('staff').insert({ property_id: b.hotel, name: x.name, portal: x.portal, pin_hash: mine[0].pin_hash, created_by: s.me.id }));
        }
      } else if (sib) await q(db().from('staff').update({ active: false }).eq('id', sib.id));
      return json({ ok: true, message: `${x.name}: ${b.access ? 'can now use' : 'no longer has access to'} ${ph[0].name}` });
    }
    if (typeof b.active === 'boolean') {
      if (id === s.me.id && !b.active) return fail("You can't turn off your own login.");
      await q(db().from('staff').update({ active: b.active }).eq('id', id));
      return json({ ok: true, message: `${x.name}: access ${b.active ? 'on' : 'off'}` });
    }
    return fail('Nothing to change.');
  } catch (e) { console.error(e); return fail(`Could not save that change. ${setupHint(e)}`, 500); }
}
