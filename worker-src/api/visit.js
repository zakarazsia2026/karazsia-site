import { json, logEvent, requireStudent, sameOrigin, WARGAMES } from '../_lib.js';

// Called quietly when a signed-in person opens a wargame page.
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  const s = await requireStudent(request, env);
  if (!s) return json({ ok: false }, 401);
  let body = {};
  try { body = await request.json(); } catch (e) {}
  const w = WARGAMES.find((x) => x.id === String(body.id || ''));
  if (!w) return json({ ok: false }, 400);
  let unlocked = !!s.m;
  if (!unlocked && env.STUDENTS) {
    try {
      const rec = JSON.parse((await env.STUDENTS.get('student:' + s.e)) || 'null');
      unlocked = !!(rec && Array.isArray(rec.unlocked) && rec.unlocked.includes(w.id));
    } catch (e) {}
  }
  await logEvent(env, request, 'open', { e: s.e, n: s.n, w: w.id, u: unlocked ? 1 : 0 });
  return json({ ok: true });
}
export const onRequest = () => json({ error: 'Not found.' }, 404);
