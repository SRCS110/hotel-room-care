// Reads Stayntouch's "Financial Transaction Revenue Summary Daily" CSV. It runs each morning and covers the whole day before.
// Only totals per category are kept. Payments and taxes aren't revenue, so they're skipped.
import { csv, iso, held } from '../csv';
import { HOTELS } from './bob';

const norm = s => String(s || '').toUpperCase().replace(/\s+/g, ' ').trim();
const head = R => R.findIndex(r => norm(r[0]) === 'CHARGE GROUP' && norm(r[1]) === 'CHARGE TYPE' && norm(r[2]) === 'AMOUNT' && norm(r[3]) === 'CHARGE CODE');
export const ROOMS = 'Rooms Revenue';

export const isRevenue = text => head(csv(text).slice(0, 6)) >= 0;

// Returns { hotel, date, rows: [{ item, code, amount }], total }.
export function readRevenue(text) {
  const R = csv(text), h = head(R), info = h > 1 && norm(R[0][0]) === 'HOTEL CODE' ? R[1] : null, ran = info && iso(info[2]);
  if (!ran) throw held('The revenue report has no hotel or date. Turn on the CSV header in Stayntouch.');
  const hotel = Object.keys(HOTELS).find(k => HOTELS[k].name.test(info[1] || ''));
  if (!hotel) throw held(`The revenue report is labelled “${String(info[1]).slice(0, 40)}”, which isn’t either hotel.`);
  const by = new Map(); let n = 0;
  for (const r of R.slice(h + 1)) {
    if (!r.some(c => String(c).trim())) continue;
    const v = Number(String(r[2] ?? '').replace(/[$,\s]/g, '')), item = String(r[0] || '').trim().slice(0, 60), code = String(r[3] || '').trim().slice(0, 20);
    if (r.length < 4 || !item || String(r[2]).trim() === '' || !Number.isFinite(v)) throw held('A line in the revenue report couldn’t be read, so none of it was saved.');
    n++;
    if (['PAYMENT', 'TAX'].includes(norm(r[1]))) continue;
    const k = `${item}\n${code}`; by.set(k, (by.get(k) || 0) + Math.round(v * 100));
  }
  if (!n) throw held('The revenue report is empty.');
  const rows = [...by].map(([k, c]) => ({ item: k.split('\n')[0], code: k.split('\n')[1], amount: c / 100 }));
  if (!rows.some(r => r.item === ROOMS)) rows.push({ item: ROOMS, code: '', amount: 0 }); // so an empty night still counts as received
  const date = new Date(Date.parse(`${ran}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  return { hotel, date, rows, total: Math.round(rows.reduce((a, r) => a + r.amount * 100, 0)) / 100 };
}
