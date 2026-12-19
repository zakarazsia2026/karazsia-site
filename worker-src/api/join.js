import { json, sign, cookieHeader, sameOrigin, logEvent, SESSION_HOURS, isAlwaysLocked, clearAccCookie } from '../_lib.js';

export async function onRequestPost({ request, env }) {
  if (!env.SESSION_SECRET) return json({ error: 'Joining is not open yet.' }, 503);
  if (!sameOrigin(request)) return json({ error: 'Request not allowed.' }, 403);

  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'Please fill in every field.' }, 400); }
  const email = String(body.email || '').trim().toLowerCase();
  const name = String(body.name || '').trim().replace(/\s+/g, ' ');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: 'Please enter a valid email address.' }, 400);
  if (name.length < 2 || name.length > 80) return json({ error: 'Please enter your first and last name.' }, 400);

  // Signing in needs only an email and name. Each wargame is unlocked with its own access code (see unlock.js).
  const role = 'member';

  const locked = await isAlwaysLocked(env, email);

  // Roster: one record per email, updated on every sign-in.
  if (env.STUDENTS) {
    const key = 'student:' + email;
    let rec = null;
    try { rec = JSON.parse((await env.STUDENTS.get(key)) || 'null'); } catch (e) {}
    const now = new Date().toISOString();
    await env.STUDENTS.put(key, JSON.stringify({
      email, name,
      first_joined: rec ? rec.first_joined : now,
      last_joined: now,
      joins: (rec ? rec.joins : 0) + 1,
      role,
      unlocked: !locked && rec && Array.isArray(rec.unlocked) ? rec.unlocked : [],
      master: !locked && rec ? !!rec.master : false,
    }));
  }

  await logEvent(env, request, 'signin', { e: email, n: name });
  const token = await sign({ e: email, n: name, m: false, r: role, exp: Date.now() + SESSION_HOURS * 3600 * 1000 }, env.SESSION_SECRET);
  const res = json({ ok: true, name }, 200, { 'Set-Cookie': cookieHeader(token, SESSION_HOURS * 3600) });
  if (locked) res.headers.append('Set-Cookie', clearAccCookie()); // always-locked sign-in: drop any earlier unlock pass
  return res;
}

export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
