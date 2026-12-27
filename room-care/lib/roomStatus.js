// Reads a Stayntouch Room Status CSV. The report also lists guests and housekeepers.
// Only the columns named below are ever looked at, and every value is turned into one of our own fixed words,
// so a guest's name can't be returned, saved or logged, even if Stayntouch moves the columns.
import { csv, iso, held } from './csv';

const COLS = {
  number: /^ROOM( (NUMBER|NO|#))?$/,
  hk: /^(ROOM STATUS|HK STATUS|HOUSEKEEPING STATUS)$/,
  occ: /^(OCCUPANCY STATUS|OCCUPANCY|IS OCCUPIED|OCCUPIED)$/,
  front: /^(FRONT OFFICE STATUS|FO STATUS)$/,
  work: /^WORK TYPE$/, task: /^TASK$/,
  inTime: /^CHECK ?-?IN TIME$/, inDate: /^CHECK ?-?IN DATE$/, outDate: /^CHECK ?-?OUT DATE$/,
  service: /^(OUT OF ORDER|OUT OF SERVICE|OOO|OOS)\b/
};
const NEED = { number: 'room number', hk: 'room status', occ: 'occupancy status' };
const norm = s => String(s || '').toUpperCase().replace(/[_\s./]+/g, ' ').trim();

export const isRoomStatus = text => csv(text).slice(0, 8).some(r => r.some(c => COLS.number.test(norm(c))) && r.some(c => COLS.occ.test(norm(c)) || COLS.hk.test(norm(c))));

// hotels: { hotele: ['201', ...], arthouse: [...] }. today: 'YYYY-MM-DD'. Returns { property, rows, arrivals, departures, inHouse }.
export function readRoomStatus(text, hotels, today) {
  const R = csv(text), h = R.findIndex(r => r.some(c => COLS.number.test(norm(c))) && r.some(c => COLS.occ.test(norm(c)) || COLS.hk.test(norm(c))));
  if (h < 0) throw held('The file isn’t a Room Status CSV.');
  const at = Object.fromEntries(Object.entries(COLS).map(([k, re]) => [k, R[h].findIndex(c => re.test(norm(c)))]));
  const missing = Object.keys(NEED).filter(k => at[k] < 0);
  if (missing.length) throw held(`Missing columns: ${missing.map(k => NEED[k]).join(', ')}. Headings: ${R[h].map(norm).join(' | ').slice(0, 300)}`);
  const rows = [], seen = new Set(); let arrivals = 0, departures = 0, inHouse = 0;
  for (const r of R.slice(h + 1)) {
    const get = k => (at[k] < 0 ? '' : norm(r[at[k]]));
    const number = get('number'); if (!/^\d{3,4}$/.test(number) || seen.has(number)) continue;
    seen.add(number);
    const o = get('occ'), occupied = /^(OCCUPIED|TRUE|YES)$/.test(o) ? true : /^(VACANT|FALSE|NO)$/.test(o) ? false : null;
    if (occupied === null) throw held(`Room ${number} has no occupied or vacant value.`);
    const hint = `${get('front')} ${get('work')} ${get('task')}`, sv = get('service');
    const on = k => at[k] >= 0 && iso(r[at[k]]) === today;
    if (/DUE ?OUT|DEPART/.test(hint) || (!occupied && on('outDate'))) departures++; // leaving today, or already left
    if (occupied) inHouse++;
    const service = /OUT OF ORDER|\bOOO\b/.test(sv) ? 'ooo' : /OUT OF SERVICE|\bOOS\b/.test(sv) ? 'oos' : '';
    const expected = !occupied && (/\d{1,2}:\d{2}/.test(get('inTime')) || /\bARRIVAL\b/.test(get('front')));
    if (expected || (occupied && on('inDate'))) arrivals++; // still to come, or checked in today
    rows.push({
      number, occupied,
      front: occupied ? (/DUE ?OUT|DEPARTURE/.test(hint) ? 'dueout' : /STAY ?OVER/.test(hint) ? 'stayover' : 'occupied')
        : expected ? 'arriving' : 'vacant',
      hk: { CLEAN: 'clean', DIRTY: 'dirty', INSPECTED: 'inspected', PICKUP: 'pickup' }[get('hk')] || '',
      service, until: service ? iso(r[at.service]) : null
    });
  }
  const property = Object.keys(hotels).find(p => hotels[p].length === rows.length && hotels[p].every(n => seen.has(n)));
  if (!property) throw held(`The report lists ${rows.length} rooms, which doesn’t match either hotel’s room list.`);
  return { property, rows, arrivals, departures, inHouse };
}
