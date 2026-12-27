// Reads a scheduled Stayntouch "Business on the Books" CSV on the server.
// Same columns and checks as the manual upload in page.html (function read); change both together.
const YEAR = 2027;
export const HOTELS = { arthouse: { rooms: 36, name: /art\s*house/i }, hotele: { rooms: 39, name: /hotel\s*e\b/i } };

function csv(t) {
  const R = []; let r = [], c = '', q = false; t = t.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
    else if (x === '"') q = true;
    else if (x === ',') { r.push(c); c = ''; }
    else if (x === '\n') { r.push(c); R.push(r); r = []; c = ''; }
    else if (x !== '\r') c += x;
  }
  if (c || r.length) { r.push(c); R.push(r); }
  return R;
}
const num = s => { const v = parseFloat(String(s || '').replace(/[$,\s]/g, '')); return Number.isFinite(v) ? v : 0; };
const iso = s => { const m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(s || ''); return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null; };
const bad = m => Object.assign(new Error(m), { held: true });

// Returns { hotel, date, covered: [2027 nights in the file], days }. Throws an error with .held when the file shouldn't be saved.
export function readBob(text) {
  const R = csv(text), head = R.findIndex(r => /^date$/i.test(r[0] || '') && /^rms$/i.test(r[1] || ''));
  if (head < 0) throw bad('The file isn’t a Business on the Books CSV.');
  const H = R[head];
  if (!/avl/i.test(H[3] || '') || !/^ooo$/i.test(H[4] || '') || !/total/i.test(H[5] || '') || !/group/i.test(H[7] || '')) throw bad('The report’s columns have changed.');
  const info = head > 1 && /hotel code/i.test(R[0][0] || '') ? R[1] : null;
  const date = info && iso(info[2]);
  if (!date) throw bad('The report has no generated date. Turn on the CSV header in Stayntouch.');

  const days = {}, covered = []; let rooms = 0, rn = 0, rev = 0, tot = null;
  for (const r of R.slice(head + 1)) {
    if (/^totals/i.test(r[0] || '')) tot = [num(r[1]), num(r[5])];
    const k = iso(r[0]); if (!k) continue;
    const a = num(r[1]), v = num(r[5]), p = num(r[7]), b = num(r[8]), gv = num(r[9]);
    rooms = Math.max(rooms, a + num(r[3]) + num(r[4])); rn += a; rev += v;
    if (!k.startsWith(`${YEAR}-`)) continue; // the file starts today, so it can include nights in other years
    covered.push(k);
    if (a || v) days[k] = [a, v, b, b ? Math.round(gv * b / (p + b) * 100) / 100 : 0];
  }
  const hotel = Object.keys(HOTELS).find(h => HOTELS[h].rooms === rooms);
  if (!hotel) throw bad(`The report shows ${rooms} rooms, which doesn’t match either hotel.`);
  if (!HOTELS[hotel].name.test(info[1] || '')) throw bad(`The report is labelled “${String(info[1]).slice(0, 40)}” but has ${rooms} rooms.`);
  if (!tot) throw bad('The report has no totals row, so it may be cut off.');
  if (Math.abs(tot[0] - rn) > 0.5 || Math.abs(tot[1] - rev) > 1) throw bad('The daily rows don’t add up to the printed totals.');
  if (!covered.length) throw bad(`The report has no ${YEAR} nights.`);
  return { hotel, date, days, covered };
}

// The file only covers some nights. Every other night keeps its last known numbers.
export function mergeBob(rep, snapshots) {
  const base = Object.values(snapshots || {}).filter(s => s.hotel === rep.hotel && s.date <= rep.date).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  if (!base) throw bad('There’s no earlier report to fill in the nights this one leaves out.');
  const days = Object.fromEntries(Object.entries(base.days).filter(([k]) => k.startsWith(`${YEAR}-`)));
  for (const k of rep.covered) delete days[k];
  return { hotel: rep.hotel, date: rep.date, blocks: base.date === rep.date || rep.covered.length > 300 ? true : base.blocks, days: { ...days, ...rep.days } };
}
