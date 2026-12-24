import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { requireSession } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

// The tracker page. Served from here, not /public, so only managers can open it.
export async function GET() {
  const s = await requireSession(['manager']);
  if (s.error) {
    if (s.error.status === 500) return s.error;
    return new Response(null, { status: 302, headers: { Location: '/', 'Cache-Control': 'no-store' } });
  }
  const html = await readFile(path.join(process.cwd(), 'lib/pace/page.html'), 'utf8');
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
