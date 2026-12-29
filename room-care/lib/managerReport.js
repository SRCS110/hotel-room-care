// Reads a Stayntouch Manager Daily Report CSV. Only the Today column's arrivals, departures and occupancy are used, for the date on the file; revenue, groups and events are ignored.
import { csv, held } from './csv';

const norm = s => String(s || '').toUpperCase().replace(/\s+/g, ' ').trim();
const sections = R => R.map((r, i) => (norm(r[0]) === 'SECTION' ? i : -1)).filter(i => i >= 0);
const find = (R, col) => sections(R).find(i => R[i].some(c => norm(c) === col));

export const isManagerReport = text => { const R = csv(text).slice(0, 60); return find(R, 'TODAY') >= 0 && find(R, 'YESTERDAY') >= 0; };

// hotels: { hotele: 39, arthouse: 36 } rooms each. Returns { property, night, arrivals, departures, in_house }.
// The file never names its hotel, so rooms occupied against the occupancy percentage decides it.
export function readManagerReport(text, hotels, today) {
  const R = csv(text), h = R.findIndex(r => norm(r[0]) === 'DATE'), night = String(R[h + 1]?.[0] || '').trim();
  if (h < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(night)) throw held('The manager report has no date.');
  // Stayntouch sends it after midnight, before the night audit moves the business date, so the file is usually dated yesterday.
  // Its numbers belong to the date printed on it: today's or yesterday's file is saved to that night, anything older is turned away.
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  if (night !== today && night !== yesterday) throw held(`This manager report is for ${night}. Only today’s or yesterday’s is used.`);
  const value = (section, label, col) => {
    const s = find(R, section), c = s >= 0 ? R[s].findIndex(x => norm(x) === col) : -1;
    if (c < 0) return null;
    for (let i = s + 1; i < R.length && norm(R[i][0]) && norm(R[i][0]) !== 'SECTION'; i++) if (norm(R[i][0]) === label) { const v = String(R[i][c] ?? '').trim(); return /^\d+(\.\d+)?$/.test(v) ? Number(v) : null; }
    return null;
  };
  const arrivals = value('TODAY', 'ARRIVALS', 'TODAY'), departures = value('TODAY', 'DEPARTURES', 'TODAY'), pct = value('TODAY', 'OCCUPANCY (%)', 'TODAY');
  if ([arrivals, departures, pct].some(v => v === null) || pct > 100) throw held('The manager report is missing today’s arrivals, departures or occupancy.');
  // Yesterday first. On a very quiet night both hotels can fit, so month to date settles it.
  const nights = { YESTERDAY: 1, MTD: new Date(Date.parse(`${night}T12:00:00Z`) - 864e5).getUTCDate() };
  let fits = Object.keys(hotels);
  for (const col of ['YESTERDAY', 'MTD']) {
    const occ = value('YESTERDAY', 'ROOMS OCCUPIED', col), p = value('YESTERDAY', 'OCCUPANCY (%)', col);
    if (fits.length > 1 && occ !== null && p !== null) fits = fits.filter(x => Math.abs(occ / nights[col] / hotels[x] * 100 - p) <= 1);
  }
  if (fits.length !== 1) throw held('The manager report’s occupancy doesn’t match either hotel’s room count.');
  return { property: fits[0], night, arrivals, departures, in_house: Math.round(pct / 100 * hotels[fits[0]]) };
}
