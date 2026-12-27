// Business on the Books starts the day it runs, so it never shows a night's same-day bookings. The forecast run for past dates does.
// Every report dated after a night shows that night's final numbers. The saved reports themselves aren't changed.
export function applyActuals(doc, actuals) {
  for (const s of Object.values(doc?.snapshots || {})) for (const a of actuals) {
    if (a.hotel_id !== s.hotel || !(a.stay_date < s.date)) continue;
    if (a.rooms || Number(a.revenue)) s.days[a.stay_date] = [a.rooms, Number(a.revenue), 0, 0]; else delete s.days[a.stay_date];
  }
  return doc;
}
