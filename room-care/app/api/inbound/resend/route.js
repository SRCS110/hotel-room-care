import { createHmac, timingSafeEqual } from 'node:crypto';
import { db, q } from '@/lib/db';
import { json, fail } from '@/lib/session';
import { readBob, mergeBob } from '@/lib/pace/bob';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const maxDuration = 30;

// Stayntouch emails its scheduled reports to pace@reports.staysantarosa.com. Resend receives them and calls this address.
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
const held = m => Object.assign(new Error(m), { held: true });
const bare = a => (/<([^>]+)>/.exec(a || '')?.[1] || a || '').trim().toLowerCase();

async function importPace(id) {
  const mail = await resend(id), au = mail.authentication || {};
  if (bare(mail.from) !== SENDER) throw held('An email came from an address other than Stayntouch.');
  if (au.dkim !== 'pass' && au.dmarc !== 'pass') throw held(`The email couldn’t be verified as coming from Stayntouch (SPF ${au.spf || 'unknown'}, DKIM ${au.dkim || 'unknown'}, DMARC ${au.dmarc || 'unknown'}).`);
  const files = ((await resend(`${id}/attachments`)).data || []).filter(f => /\.csv$/i.test(f.filename || ''));
  if (files.length !== 1) throw held(files.length ? 'The email has more than one CSV.' : 'The email has no CSV attached.');
  if (files[0].size > 2e6 || !/^https:\/\//.test(files[0].download_url || '')) throw held('The attached file couldn’t be read.');
  const f = await fetch(files[0].download_url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!f.ok) throw new Error(`Attachment answered ${f.status}`);
  const rep = readBob(await f.text());
  try {
    const doc = mergeBob(rep, (await q(db().rpc('pace_read'))).snapshots);
    await q(db().rpc('pace_save', { p_path: `snapshots/${doc.hotel}_${doc.date}`, p_doc: doc }));
  } catch (e) { throw Object.assign(e, { rep }); }
  return rep;
}
const log = row => q(db().from('pace_imports').upsert(row, { onConflict: 'email_id' })).catch(e => console.error('pace_imports', e.message));

export async function POST(req) {
  const raw = await req.text();
  if (!signed(req, raw)) return fail('Not allowed.', 401);
  let ev; try { ev = JSON.parse(raw); } catch { return fail('Bad request.'); }
  const d = ev.data || {}, id = String(d.email_id || '');
  if (ev.type !== 'email.received' || !/^[\w-]{8,64}$/.test(id)) return json({ ok: true });
  if (![...(d.to || []), ...(d.cc || []), ...(d.bcc || []), ...(d.received_for || [])].some(a => bare(a).startsWith('pace@'))) return json({ ok: true });
  const seen = await q(db().from('pace_imports').select('status').eq('email_id', id).limit(1)).catch(() => []);
  if (seen[0]?.status === 'saved') return json({ ok: true });
  try {
    const rep = await importPace(id);
    await log({ email_id: id, hotel_id: rep.hotel, report_date: rep.date, status: 'saved', note: '' });
  } catch (e) {
    console.error('pace import', id, e.message);
    if (!e.held) return fail('Try again.', 500); // Resend sends it again later
    await log({ email_id: id, hotel_id: e.rep?.hotel || null, report_date: e.rep?.date || null, status: 'held', note: e.message.slice(0, 300) });
  }
  return json({ ok: true });
}
