import 'server-only';
import { db, q } from './db';

// Stayntouch's counts by night. One source per number:
//   Forecast (fc_*): arrivals, departures and occupied rooms, for the Daily log and Linen. Each file starts the day after it's sent, so the Manager Daily Report fills in today (same columns).
//   Room Status (departures, in_house): Daily log only, and only on days no forecast covers. Never arrivals: it misses reservations with no room yet.
//   booked, available: past nights only, from a Business on the Books run for past dates.
export async function nightCounts(property, from, to) {
  const rows = await q(db().from('occupancy_nights').select('*').eq('property_id', property).gte('night', from).lte('night', to));
  return Object.fromEntries(rows.map(o => [o.night, {
    forecast: o.fc_at ? { arrivals: o.fc_arrivals, departures: o.fc_departures, occupied: o.fc_in_house } : null,
    roomStatus: { departures: o.departures ?? null, occupied: o.in_house ?? null },
    books: { booked: o.booked ?? null, available: o.available ?? null }
  }]));
}
