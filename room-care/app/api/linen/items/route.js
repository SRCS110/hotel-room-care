import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { clean } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// Managers edit linen items: par per room, unit price, bundle size; add or retire items.
export async function PUT(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const b = await req.json();
    const list = (Array.isArray(b.items) ? b.items : []).slice(0, 40);
    for (const [i, it] of list.entries()) {
      const name = clean(it.name, 40); if (!name) continue;
      const row = { name, par: Math.max(0, Number(it.par) || 0), unit_price: Math.max(0, Number(it.price) || 0), bundle_size: Number(it.bundle) > 0 ? Math.round(Number(it.bundle)) : null, sort: (i + 1) * 10, active: it.active !== false };
      if (it.id) await q(db().from('linen_items').update(row).eq('id', Number(it.id)).eq('property_id', s.property));
      else await q(db().from('linen_items').insert({ ...row, property_id: s.property }));
    }
    return json({ ok: true });
  } catch (e) { console.error(e); return fail(`Could not save linen items. ${setupHint(e)}`, 500); }
}
