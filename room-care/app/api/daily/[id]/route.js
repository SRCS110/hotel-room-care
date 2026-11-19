import { db, q, setupHint } from '@/lib/db';
import { json, fail, requireSession, sameOrigin } from '@/lib/session';
import { clean } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

async function load(s, id) {
  const r = (await q(db().from('daily_log_entries').select('id,property_id,created_by').eq('id', id).limit(1)))[0];
  return r && r.property_id === s.property ? r : null;
}

// Mark done / not done (anyone on the log), or edit the text (author or manager).
export async function PATCH(req, { params }) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['frontdesk', 'manager']); if (s.error) return s.error;
  try {
    const e = await load(s, Number(params.id)); if (!e) return fail('Note not found.', 404);
    const b = await req.json(), up = {};
    if (typeof b.done === 'boolean') Object.assign(up, { done: b.done, done_by: b.done ? s.me.id : null, done_at: b.done ? new Date().toISOString() : null });
    if (b.body !== undefined) {
      if (e.created_by !== s.me.id && s.me.portal !== 'manager') return fail('Only the person who wrote it or a manager can edit it.', 403);
      const body = clean(b.body, 2000); if (!body) return fail('Write the note first.'); up.body = body;
    }
    if (!Object.keys(up).length) return fail('Nothing to change.');
    await q(db().from('daily_log_entries').update(up).eq('id', e.id));
    return json({ ok: true });
  } catch (err) { console.error(err); return fail(`Could not save that change. ${setupHint(err)}`, 500); }
}

// Delete (author or manager).
export async function DELETE(req, { params }) {
  if (!sameOrigin(req)) return fail('Bad request.', 400);
  const s = await requireSession(['frontdesk', 'manager']); if (s.error) return s.error;
  try {
    const e = await load(s, Number(params.id)); if (!e) return fail('Note not found.', 404);
    if (e.created_by !== s.me.id && s.me.portal !== 'manager') return fail('Only the person who wrote it or a manager can delete it.', 403);
    await q(db().from('daily_log_entries').delete().eq('id', e.id));
    return json({ ok: true });
  } catch (err) { console.error(err); return fail(`Could not delete that note. ${setupHint(err)}`, 500); }
}
