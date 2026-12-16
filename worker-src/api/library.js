import { json, requireStudent, accCookieIds, WARGAMES } from '../_lib.js';

// Only signed-in students get the library. A wargame is unlocked for a student who entered its
// access code (/api/unlock) or who signed in with the master code.
export async function onRequestGet({ request, env }) {
  const s = await requireStudent(request, env);
  if (!s) return json({ ok: false, error: 'Please sign in first.' }, 401);
  let unlocked = [];
  if (env.STUDENTS) {
    try {
      const rec = JSON.parse((await env.STUDENTS.get('student:' + s.e)) || 'null');
      if (rec && Array.isArray(rec.unlocked)) unlocked = rec.unlocked;
    } catch (e) {}
  }
  for (const id of await accCookieIds(request, env, s.e)) if (!unlocked.includes(id)) unlocked.push(id);
  return json({
    ok: true,
    name: s.n,
    wargames: WARGAMES.map((w) => ({ id: w.id, title: w.title, locked: !(s.m || unlocked.includes(w.id)) })),
  });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
