import { json, requireStudent, WARGAMES } from '../_lib.js';

// Only signed-in students get the library. Every wargame is locked for now;
// per-wargame session codes will unlock them in a later step. A master-code sign-in (s.m)
// is always unlocked, and any future unlock check must honor s.m too.
export async function onRequestGet({ request, env }) {
  const s = await requireStudent(request, env);
  if (!s) return json({ ok: false, error: 'Please sign in first.' }, 401);
  return json({ ok: true, name: s.n, wargames: WARGAMES.map((w) => ({ id: w.id, title: w.title, locked: !s.m })) });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
