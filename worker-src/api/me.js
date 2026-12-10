import { json, requireStudent } from '../_lib.js';

export async function onRequestGet({ request, env }) {
  const s = await requireStudent(request, env);
  return s ? json({ ok: true, name: s.n, email: s.e, master: !!s.m, role: s.r || '' }) : json({ ok: false }, 401);
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
