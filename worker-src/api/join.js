import { json, sign, sameStr, cookieHeader, sameOrigin, normCode, SESSION_HOURS } from '../_lib.js';

const MAX_FAILS = 10; // wrong codes allowed per IP per 15 minutes

export async function onRequestPost({ request, env }) {
  if (!env.SESSION_SECRET || !(env.ACCESS_CODES || env.MASTER_CODE)) return json({ error: 'Joining is not open yet.' }, 503);
  if (!sameOrigin(request)) return json({ error: 'Request not allowed.' }, 403);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = 'rl:' + ip;
  const fails = env.STUDENTS ? parseInt((await env.STUDENTS.get(rlKey)) || '0', 10) : 0;
  if (fails >= MAX_FAILS) return json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, 429);

  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'Please fill in every field.' }, 400); }
  const email = String(body.email || '').trim().toLowerCase();
  const name = String(body.name || '').trim().replace(/\s+/g, ' ');
  const rawCode = String(body.code || '').trim();
  const code = normCode(rawCode);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: 'Please enter a valid email address.' }, 400);
  if (name.length < 2 || name.length > 80) return json({ error: 'Please enter your first and last name.' }, 400);
  if (!code || code.length > 64) return json({ error: 'Please enter your access code.' }, 400);

  // Master code (a secret in Cloudflare, never in this repo): exact match, grants access to everything.
  const master = !!env.MASTER_CODE && (await sameStr(rawCode, String(env.MASTER_CODE).trim()));
  let ok = master;
  for (const c of String(env.ACCESS_CODES || '').split(',').map(normCode).filter(Boolean)) {
    if (await sameStr(code, c)) ok = true;
  }
  if (!ok) {
    if (env.STUDENTS) await env.STUDENTS.put(rlKey, String(fails + 1), { expirationTtl: 900 });
    return json({ error: 'That access code is not valid. Check it with your instructor.' }, 401);
  }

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
      master: master || (rec ? !!rec.master : false),
    }));
  }

  const token = await sign({ e: email, n: name, m: master, exp: Date.now() + SESSION_HOURS * 3600 * 1000 }, env.SESSION_SECRET);
  return json({ ok: true, name }, 200, { 'Set-Cookie': cookieHeader(token, SESSION_HOURS * 3600) });
}

export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
