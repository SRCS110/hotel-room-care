import 'server-only';
import { db, q } from '../db';
import { readRevenue } from './revenue';

// Used by the emailed report and by Add report on the Budget page.
export async function importRevenue(text) {
  const rep = readRevenue(text);
  await q(db().rpc('revenue_save', { p_hotel: rep.hotel, p_date: rep.date, p_rows: rep.rows }));
  console.log('report loaded: revenue', rep.hotel, rep.date);
  return rep;
}
