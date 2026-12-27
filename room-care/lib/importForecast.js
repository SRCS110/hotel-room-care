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
// at: when the file was sent. The newest file wins for each night that isn't final yet.
export async function importForecast(text, at, filename) {
  const rep = readForecast(text, await roomCounts(), localDay(at), filename);
  const from = rep.rows[0].night, to = rep.rows[rep.rows.length - 1].night, today = localDay(at), yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  // Past nights are fact. A number saved after its night ended is final, so a past run only updates yesterday (for same-day pickup) and fills nights that were never finalized.
  let rows = rep.rows;
  if (from < yesterday) {
    const saved = await q(db().from('occupancy_nights').select('*').eq('property_id', rep.property).gte('night', from).lt('night', yesterday));
    const final = new Set(saved.filter(o => o.fc_at && localDay(o.fc_at) > o.night).map(o => o.night));
    rows = rows.filter(r => !final.has(r.night));
  }
  const kept = rep.rows.length - rows.length;
  // Finished nights also give Pace their final rooms and revenue. Saved first, so a failure here is retried before the night is marked final.
  const done = rows.filter(r => r.night < today && r.revenue !== null).map(r => ({ hotel_id: rep.property, stay_date: r.night, rooms: r.in_house, revenue: r.revenue, saved_at: at }));
  if (done.length) await q(db().from('pace_actuals').upsert(done, { onConflict: 'hotel_id,stay_date' })).catch(e => {
    if (!/pace_actuals/.test(e.message) || !/could not find|does not exist|schema cache/i.test(e.message)) throw e;
    console.error('pace_actuals is missing: run 015_pace_actuals.sql');
  });
  if (rows.length) await q(db().rpc('forecast_save', { p_property: rep.property, p_at: at, p_rows: rows.map(({ revenue, ...r }) => r) }));
  console.log('report loaded: forecast', rep.property, from, 'to', to, kept ? `(${kept} final nights left alone)` : '');
  return { property: rep.property, from, to, kept };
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
