import { json, sign, verify, getCookie, sameOrigin, sameStr, normCode, codeSets, logEvent } from '../_lib.js';

export const ICOOKIE = 'kz_instr';
const HOURS = 12;
const MAX_FAILS = 10; // wrong codes allowed per IP per 15 minutes
const cookie = (token, maxAge) => `${ICOOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

export async function isInstructor(request, env) {
  const p = await verify(getCookie(request, ICOOKIE), env.SESSION_SECRET);
  return !!(p && p.i === 1);
}

export async function onRequestGet({ request, env }) {
  return (await isInstructor(request, env)) ? json({ ok: true }) : json({ ok: false });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Request not allowed.' }, 403);
  if (!env.SESSION_SECRET) return json({ error: 'Instructor access is not open yet.' }, 503);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'Please enter the instructor code.' }, 400); }
  if (body.logout) return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = 'rl:' + ip;
  let fails = 0;
  if (env.STUDENTS) {
    fails = parseInt((await env.STUDENTS.get(rlKey)) || '0', 10);
    if (fails >= MAX_FAILS) return json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, 429);
  }
  const raw = String(body.code || '').trim();
  const code = normCode(raw);
  if (!code || code.length > 64) return json({ error: 'Please enter the instructor code.' }, 400);

  const master = !!env.MASTER_CODE && (await sameStr(raw, String(env.MASTER_CODE).trim()));
  const sets = codeSets(env, 'INSTRUCTOR_CODES?');
  if (!master && !sets.length) return json({ error: 'The instructor code has not been set yet.' }, 503);
  let ok = master;
  for (const set of sets) for (const c of set.codes) if (await sameStr(code, c)) ok = true;
  if (!ok) {
    if (env.STUDENTS) await env.STUDENTS.put(rlKey, String(fails + 1), { expirationTtl: 900 });
    await logEvent(env, request, 'instructor_fail', {});
    return json({ error: 'That instructor code is not valid.' }, 401);
  }
  await logEvent(env, request, 'instructor_unlock', {});
  const token = await sign({ i: 1, exp: Date.now() + HOURS * 3600 * 1000 }, env.SESSION_SECRET);
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(token, HOURS * 3600) });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
