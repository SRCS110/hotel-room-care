import { createHmac, timingSafeEqual } from 'node:crypto';
import { db, q } from '@/lib/db';
import { json, fail } from '@/lib/session';
import { isBob, readBob, mergeBob } from '@/lib/pace/bob';
import { isForecast, readForecast } from '@/lib/forecast';
import { isRoomStatus, readRoomStatus } from '@/lib/roomStatus';
import { held, outline } from '@/lib/csv';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const maxDuration = 30;

// Stayntouch emails its scheduled reports to pace@ and rooms@reports.staysantarosa.com. Resend receives them and calls this address.
// The Room Status report contains guest names. The file is read in memory only: never log, save or return its contents.
// No sign-in here: every call must carry Resend's signature, and every email must be a verified one from Stayntouch.
const SENDER = 'admin@stayntouch.com', API = 'https://api.resend.com/emails/receiving/';

function signed(req, raw) {
  const secret = (process.env.RESEND_WEBHOOK_SECRET || '').trim(), id = req.headers.get('svix-id'), ts = req.headers.get('svix-timestamp');
  if (!secret || !id || !ts || !(Math.abs(Date.now() / 1000 - Number(ts)) < 300)) return false;
  const want = createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64')).update(`${id}.${ts}.${raw}`).digest();
  return (req.headers.get('svix-signature') || '').split(' ').some(s => {
    const got = Buffer.from(s.replace(/^v1,/, ''), 'base64');
    return s.startsWith('v1,') && got.length === want.length && timingSafeEqual(got, want);
  });
}
async function resend(path) {
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${(process.env.RESEND_API_KEY || '').trim()}` }, cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`Resend answered ${r.status}`);
  return r.json();
}
const bare = a => (/<([^>]+)>/.exec(a || '')?.[1] || a || '').trim().toLowerCase();

// Returns { mail, text } for a verified email with one CSV.
async function openMail(id) {
  const mail = await resend(id), au = mail.authentication || {};
  if (bare(mail.from) !== SENDER) throw held('An email came from an address other than Stayntouch.');
  if (au.dkim !== 'pass' && au.dmarc !== 'pass') throw held(`The email couldn’t be verified as coming from Stayntouch (SPF ${au.spf || 'unknown'}, DKIM ${au.dkim || 'unknown'}, DMARC ${au.dmarc || 'unknown'}).`);
  const files = ((await resend(`${id}/attachments`)).data || []).filter(f => /\.csv$/i.test(f.filename || ''));
  if (files.length !== 1) throw held(files.length ? 'The email has more than one CSV.' : 'The email has no CSV attached.');
  if (files[0].size > 2e6 || !/^https:\/\//.test(files[0].download_url || '')) throw held('The attached file couldn’t be read.');
  const f = await fetch(files[0].download_url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!f.ok) throw new Error(`Attachment answered ${f.status}`);
  return { mail, text: await f.text(), filename: files[0].filename };
}
// Which report fills which number is listed in lib/nights.js. A problem here never blocks the report itself.
const nights = (property, rows) => q(db().rpc('occupancy_save', { p_property: property, p_rows: rows })).catch(e => console.error('occupancy_nights', e.message));
async function importPace(text) {
  const rep = readBob(text);
  if (rep.past) { await nights(rep.hotel, rep.nights); console.log('report loaded: past nights', rep.hotel, rep.nights.length); return rep; }
  try {
    const doc = mergeBob(rep, (await q(db().rpc('pace_read'))).snapshots);
    await q(db().rpc('pace_save', { p_path: `snapshots/${doc.hotel}_${doc.date}`, p_doc: doc }));
  } catch (e) { throw Object.assign(e, { rep }); }
  console.log('report loaded: business on the books', rep.hotel, rep.date);
  return rep;
}
const localDay = at => new Date(at).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
async function roomLists() {
  const hotels = {};
  for (const r of await q(db().from('rooms').select('property_id,number').eq('kind', 'room'))) (hotels[r.property_id] ||= []).push(r.number);
  return hotels;
}
async function importForecast(text, at, filename) {
  const sizes = Object.fromEntries(Object.entries(await roomLists()).map(([p, l]) => [p, l.length]));
  const rep = readForecast(text, sizes, localDay(at), filename);
  await q(db().rpc('forecast_save', { p_property: rep.property, p_at: at, p_rows: rep.rows }));
  console.log('report loaded: forecast', rep.property, rep.rows[0].night, 'to', rep.rows[rep.rows.length - 1].night);
}
async function importRooms(text, at) {
  const hotels = await roomLists(), night = localDay(at), rep = readRoomStatus(text, hotels, night);
  const newest = await q(db().rpc('room_status_save', { p_property: rep.property, p_at: at, p_rows: rep.rows }));
  await nights(rep.property, [{ night, departures: rep.departures, ...(newest === false ? {} : { in_house: rep.inHouse }) }]);
  console.log('report loaded: room status', rep.property, newest === false ? '(older than the saved one)' : '');
}
const log = row => q(db().from('pace_imports').upsert(row, { onConflict: 'email_id' })).catch(e => console.error('pace_imports', e.message));

export async function POST(req) {
  const raw = await req.text();
  if (!signed(req, raw)) return fail('Not allowed.', 401);
  let ev; try { ev = JSON.parse(raw); } catch { return fail('Bad request.'); }
  const d = ev.data || {}, id = String(d.email_id || '');
  if (ev.type !== 'email.received' || !/^[\w-]{8,64}$/.test(id)) return json({ ok: true });
  const to = [...(d.to || []), ...(d.cc || []), ...(d.bcc || []), ...(d.received_for || [])].map(bare), pace = to.some(a => a.startsWith('pace@'));
  if (!pace && !to.some(a => a.startsWith('rooms@'))) return json({ ok: true });
  // A replayed email is read again only if it's still that hotel's newest saved report, so an old one can't undo newer numbers.
  const seen = await q(db().from('pace_imports').select('status,hotel_id').eq('email_id', id).limit(1)).catch(() => []);
  if (seen[0]?.status === 'saved') {
    const last = await q(db().from('pace_imports').select('email_id').eq('hotel_id', seen[0].hotel_id).eq('status', 'saved').order('received_at', { ascending: false }).limit(1));
    if (last[0]?.email_id !== id) return json({ ok: true });
  }
  try {
    const { mail, text, filename } = await openMail(id);
    const at = new Date(mail.created_at || Date.now()).toISOString();
    if (isForecast(text)) { await importForecast(text, at, filename); return json({ ok: true }); }
    if (!isBob(text)) {
      if (!isRoomStatus(text)) { console.warn('unknown report', outline(text)); throw held('The file isn’t a report this app reads.'); }
      await importRooms(text, at);
      return json({ ok: true });
    }
    const rep = await importPace(text);
    if (!rep.past) await log({ email_id: id, hotel_id: rep.hotel, report_date: rep.date, status: 'saved', note: '' });
  } catch (e) {
    console.error('report import', id, e.message);
    if (!e.held) return fail('Try again.', 500); // Resend sends it again later
    if (pace) await log({ email_id: id, hotel_id: e.rep?.hotel || null, report_date: e.rep?.date || null, status: 'held', note: e.message.slice(0, 300) });
  }
  return json({ ok: true });
}
