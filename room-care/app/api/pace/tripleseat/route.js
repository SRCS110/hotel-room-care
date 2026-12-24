import { fail, requireSession } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// Live Tripleseat calendar feed for the pace tracker. The feed address is private: it stays in Vercel
// (TRIPLESEAT_ICS_URL) and is never sent to the browser or saved in this repo.
export async function GET() {
  const s = await requireSession(['manager']); if (s.error) return s.error;
  const url = (process.env.TRIPLESEAT_ICS_URL || '').trim();
  if (!/^https:\/\/app\.tripleseat\.com\/cal\/\w+\.ics$/.test(url)) return fail('The Tripleseat feed isn’t set up. Add TRIPLESEAT_ICS_URL in Vercel, then redeploy.', 503);
  try {
    const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const text = await r.text();
    if (!r.ok || !text.includes('BEGIN:VCALENDAR')) throw new Error(`Tripleseat feed answered ${r.status}`);
    return new Response(text, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } });
  } catch (e) { console.error('tripleseat', e.message); return fail('Tripleseat couldn’t be reached.', 502); }
}
