import { db, q } from '@/lib/db';
import { json, requireSession } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

// Recent emailed reports, so the tracker can say when one last arrived or why one was held.
export async function GET() {
  const s = await requireSession(['manager']); if (s.error) return s.error;
  try { return json({ items: await q(db().from('pace_imports').select('received_at,hotel_id,report_date,status,note').order('received_at', { ascending: false }).limit(40)) }); }
  catch (e) { console.error(e); return json({ items: [] }); }
}
