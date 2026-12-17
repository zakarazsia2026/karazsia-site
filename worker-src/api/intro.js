import { json, requireStudent, sameOrigin } from '../_lib.js';

// Remembers, per email + name, whether the College Readiness intro pop-up should show on entry.
// Same email and same name: the first visit shows it, later visits don't (unless the player turns it back on).
// A different name on the same email counts as a new player.
const norm = (n) => String(n || '').trim().replace(/\s+/g, ' ').toLowerCase();
const keyFor = (s) => 'intro:' + String(s.e || '').trim().toLowerCase();

export async function onRequestGet({ request, env }) {
  const s = await requireStudent(request, env);
  if (!s || !s.e || !env.STUDENTS) return json({ ok: false }, 200, { 'Cache-Control': 'no-store' });
  let rec = null;
  try { rec = JSON.parse((await env.STUDENTS.get(keyFor(s))) || 'null'); } catch (e) {}
  const same = rec && rec.name === norm(s.n);
  return json({ ok: true, first: !same, off: same ? !!rec.off : false }, 200, { 'Cache-Control': 'no-store' });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Request not allowed.' }, 403);
  const s = await requireStudent(request, env);
  if (!s || !s.e || !env.STUDENTS) return json({ ok: false }, 401);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'Bad request.' }, 400); }
  await env.STUDENTS.put(keyFor(s), JSON.stringify({ name: norm(s.n), off: !!body.off, at: new Date().toISOString() }));
  return json({ ok: true, off: !!body.off }, 200, { 'Cache-Control': 'no-store' });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
