import 'server-only';
import { db, q } from './db';

const most = (a, b) => (a == null ? b ?? null : b == null ? a : Math.max(a, b));

// Stayntouch's counts by night. Arrivals come only from the forecast: Room Status misses every reservation that has no room yet.
// Departures use the higher of the forecast and Room Status, which also sees guests who leave early.
export async function nightCounts(property, from, to) {
  const rows = await q(db().from('occupancy_nights').select('*').eq('property_id', property).gte('night', from).lte('night', to)).catch(() => []);
  return Object.fromEntries(rows.map(o => [o.night, {
    booked: o.booked ?? null, available: o.available ?? null,
    arrivals: o.fc_arrivals ?? null, departures: most(o.fc_departures, o.departures), inhouse: o.in_house ?? o.fc_in_house ?? null
  }]));
}
