import 'server-only';
import { db, q } from './db';
import { readForecast } from './forecast';

export const localDay = at => new Date(at).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
export async function roomLists() {
  const hotels = {};
  for (const r of await q(db().from('rooms').select('property_id,number').eq('kind', 'room'))) (hotels[r.property_id] ||= []).push(r.number);
  return hotels;
}
// Used by the emailed report and by the Linen page's upload button. at: when the file was sent. The newest file wins for each night.
export async function importForecast(text, at, filename) {
  const sizes = Object.fromEntries(Object.entries(await roomLists()).map(([p, l]) => [p, l.length]));
  const rep = readForecast(text, sizes, localDay(at), filename);
  await q(db().rpc('forecast_save', { p_property: rep.property, p_at: at, p_rows: rep.rows }));
  const from = rep.rows[0].night, to = rep.rows[rep.rows.length - 1].night;
  console.log('report loaded: forecast', rep.property, from, 'to', to);
  return { property: rep.property, from, to };
}
