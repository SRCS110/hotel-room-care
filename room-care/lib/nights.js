import 'server-only';
import { db, q } from './db';

const most = (a, b) => (a == null ? b ?? null : b == null ? a : Math.max(a, b));

// Stayntouch's counts by night. Room Status only sees assigned rooms and the forecast misses same-day changes, so the higher of the two is used.
export async function nightCounts(property, from, to) {
  const rows = await q(db().from('occupancy_nights').select('*').eq('property_id', property).gte('night', from).lte('night', to)).catch(() => []);
  return Object.fromEntries(rows.map(o => [o.night, {
    booked: o.booked ?? null, available: o.available ?? null,
    arrivals: most(o.fc_arrivals, o.arrivals), departures: most(o.fc_departures, o.departures), inhouse: o.in_house ?? o.fc_in_house ?? null
  }]));
}
