// Reads a Stayntouch Forecast CSV: arrivals, departures and occupied rooms per night.
// The nightly one covers the next 30 nights, starting tomorrow. Any length works. One run for past dates fills in what really happened.
import { csv, iso, held } from './csv';

const norm = s => String(s || '').toUpperCase().replace(/\s+/g, ' ').trim();
const head = R => R.findIndex(r => norm(r[0]) === 'DATE' && ['ARR', 'DEP', 'OCC', 'OCC %'].every(k => r.some(c => norm(c) === k)));
const DAY = 864e5;

export const isForecast = text => head(csv(text).slice(0, 8)) >= 0;

// hotels: { hotele: 39, arthouse: 36 } rooms each. today: 'YYYY-MM-DD' when the file was sent.
// The file never names its hotel, so the room count behind the occupancy percentages decides it, checked against the file name.
export function readForecast(text, hotels, today, filename = '') {
  const R = csv(text), h = head(R);
  if (h < 0) throw held('The file isn’t a Forecast CSV.');
  const at = k => R[h].findIndex(c => norm(c) === k), [ia, id, io, ip, iv] = ['ARR', 'DEP', 'OCC', 'OCC %', 'REV'].map(at);
  const int = v => { const s = String(v ?? '').trim(); if (!/^\d{1,4}$/.test(s)) throw held('The forecast has a count that isn’t a whole number.'); return Number(s); };
  const money = v => { const n = Number(String(v ?? '').replace(/[$,\s]/g, '')); return String(v ?? '').trim() && Number.isFinite(n) ? n : null; };
  const rows = []; let tot = null;
  for (const r of R.slice(h + 1)) {
    if (/^TOTALS?$/.test(norm(r[0]))) { tot = [int(r[ia]), int(r[id])]; break; }
    const night = iso(r[0]); if (!night) continue;
    rows.push({ night, arrivals: int(r[ia]), departures: int(r[id]), in_house: int(r[io]), pct: parseFloat(r[ip]), revenue: iv < 0 ? null : money(r[iv]) });
  }
  const sum = k => rows.reduce((a, r) => a + r[k], 0), days = n => Date.parse(`${n}T12:00:00Z`) / DAY;
  if (!rows.length || !tot || tot[0] !== sum('arrivals') || tot[1] !== sum('departures')) throw held('The forecast’s days don’t add up to its totals.');
  if (rows.some((r, i) => i && days(r.night) - days(rows[i - 1].night) !== 1)) throw held('The forecast skips a day.');
  const lead = days(rows[0].night) - days(today);
  if (lead < -400 || lead > 2) throw held(`The forecast starts ${rows[0].night}, which doesn’t fit a file sent ${today}.`);
  const busy = rows.filter(r => r.in_house > 0), fits = Object.keys(hotels).filter(p => busy.length && busy.every(r => Math.abs(r.in_house / hotels[p] * 100 - r.pct) < 0.02));
  if (fits.length !== 1) throw held('The forecast’s occupancy doesn’t match either hotel’s room count.');
  const named = /^\W*HOTEL ?_?E(?![A-Z])/i.test(filename) ? 'hotele' : /^\W*ART/i.test(filename) ? 'arthouse' : fits[0];
  if (named !== fits[0]) throw held('The forecast’s file name and room count point to different hotels.');
  return { property: fits[0], rows: rows.map(({ pct, ...r }) => r) };
}
