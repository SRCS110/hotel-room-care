import 'server-only';
import { db, q } from './db';
import { readForecast } from './forecast';
import { readManagerReport } from './managerReport';

export const localDay = at => new Date(at).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
export async function roomLists() {
  const hotels = {};
  for (const r of await q(db().from('rooms').select('property_id,number').eq('kind', 'room'))) (hotels[r.property_id] ||= []).push(r.number);
  return hotels;
}
const roomCounts = async () => Object.fromEntries(Object.entries(await roomLists()).map(([p, l]) => [p, l.length]));

// Both importers are used by the emailed reports and by the Linen page's upload button.
// at: when the file was sent. The newest file wins for each night.
export async function importForecast(text, at, filename) {
  const rep = readForecast(text, await roomCounts(), localDay(at), filename);
  await q(db().rpc('forecast_save', { p_property: rep.property, p_at: at, p_rows: rep.rows }));
  const from = rep.rows[0].night, to = rep.rows[rep.rows.length - 1].night;
  console.log('report loaded: forecast', rep.property, from, 'to', to);
  return { property: rep.property, from, to };
}

// Today's numbers. The report counts guests still due to arrive or leave, so both drop as the day goes on: keep the day's highest.
export async function importManagerReport(text, at) {
  const rep = readManagerReport(text, await roomCounts(), localDay(at));
  const o = (await q(db().from('occupancy_nights').select('*').eq('property_id', rep.property).eq('night', rep.night).limit(1)))[0] || {};
  const row = { night: rep.night, in_house: rep.in_house, arrivals: Math.max(rep.arrivals, o.fc_arrivals ?? 0), departures: Math.max(rep.departures, o.fc_departures ?? 0, o.departures ?? 0) };
  await q(db().rpc('forecast_save', { p_property: rep.property, p_at: at, p_rows: [row] }));
  console.log('report loaded: manager daily', rep.property, rep.night);
  return { property: rep.property, from: rep.night, to: rep.night };
}
