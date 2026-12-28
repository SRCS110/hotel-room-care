import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { importRevenue } from '@/lib/pace/importRevenue';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

const YEAR = 2027, HOTELS = { arthouse: 'Art House', hotele: 'Hotel E' };
const hint = e => (/budget_|revenue_|pace_/.test(String(e?.message)) && /could not find|does not exist|schema cache/i.test(e.message)
  ? 'The budget tables are missing. Run supabase/migrations/016_pace_budget.sql in the Supabase SQL Editor.' : setupHint(e));

export async function GET() {
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try { return json(await q(db().rpc('budget_read', { p_year: YEAR }))); }
  catch (e) { console.error(e); return fail(`Could not load the budget. ${hint(e)}`, 500); }
}

// { hotel, items: { 'Parking': [12 amounts, null when blank] } } saves a hotel's budget. { text } loads one daily revenue CSV.
export async function POST(req) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try {
    const b = await req.json().catch(() => ({}));
    if (typeof b.text === 'string') {
      if (b.text.length > 2e6) return fail('That file is too big.');
      const r = await importRevenue(b.text);
      return json({ ok: true, message: `${HOTELS[r.hotel]}: revenue loaded for ${new Date(`${r.date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}.` });
    }
    if (!HOTELS[b.hotel] || !b.items || typeof b.items !== 'object') return fail('Unknown request.');
    const names = Object.keys(b.items), rows = [];
    if (names.length > 40 || names.some(n => !n.trim() || n.length > 60)) return fail('Check the item names.');
    for (const n of names) {
      if (!Array.isArray(b.items[n]) || b.items[n].length !== 12) return fail('Unknown request.');
      for (const [i, v] of b.items[n].entries()) {
        if (v === null) continue;
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1e8) return fail(`Check ${n}: every amount must be a positive number.`);
        rows.push({ item: n, month: i + 1, amount: Math.round(v * 100) / 100 });
      }
    }
    await q(db().rpc('budget_save', { p_hotel: b.hotel, p_rows: rows }));
    return json({ ok: true });
  } catch (e) {
    if (e.held) return fail(e.message);
    console.error(e); return fail(`Could not save. ${hint(e)}`, 500);
  }
}
