import { json, logEvent, requireStudent, sameStr, sameOrigin, normCode, codeSets, sessionBase, accCookieIds, accCookieHeader, isAlwaysLocked, WARGAMES } from '../_lib.js';

const MAX_FAILS = 10; // wrong access codes allowed per IP per 15 minutes

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Request not allowed.' }, 403);
  const s = await requireStudent(request, env);
  if (!s) return json({ error: 'Please sign in first.' }, 401);
  if (!env.STUDENTS) return json({ error: 'Unlocking is not available yet.' }, 503);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = 'rl:' + ip;
  const fails = parseInt((await env.STUDENTS.get(rlKey)) || '0', 10);
  if (fails >= MAX_FAILS) return json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, 429);

  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'Please enter an access code.' }, 400); }
  const wargame = WARGAMES.find((w) => w.id === String(body.id || ''));
  const code = normCode(body.code);
  if (!wargame) return json({ error: 'Unknown wargame.' }, 400);
  if (!code || code.length > 64) return json({ error: 'Please enter an access code.' }, 400);

  // Master code: exact match, unlocks every wargame for this person.
  const master = !!env.MASTER_CODE && (await sameStr(String(body.code || '').trim(), String(env.MASTER_CODE).trim()));
  const sets = master ? [] : codeSets(env, sessionBase(wargame.id));
  // Codes that open every wargame: variables named ACCESS_CODE_<ROLE> whose role is in FULL_ACCESS_ROLES (default PARENTS,COLLEAGUES).
  const fullRoles = String(env.FULL_ACCESS_ROLES || 'PARENTS,PARENT,COLLEAGUES,COLLEAGUE').split(',').map((r) => r.trim().toLowerCase()).filter(Boolean);
  const fullSets = master ? [] : codeSets(env, 'ACCESS_CODES?').filter((x) => fullRoles.includes(x.role));
  if (!master && !sets.length && !fullSets.length) return json({ error: 'This wargame has no access code yet. Check with your instructor.' }, 503);
  let ok = master, full = master;
  for (const set of sets) for (const c of set.codes) if (await sameStr(code, c)) ok = true;
  for (const set of fullSets) for (const c of set.codes) if (await sameStr(code, c)) { ok = true; full = true; }
  if (!ok) {
    await env.STUDENTS.put(rlKey, String(fails + 1), { expirationTtl: 900 });
    await logEvent(env, request, 'unlock_fail', { e: s.e, n: s.n, w: wargame.id });
    return json({ error: 'That access code is not valid for this wargame.' }, 401);
  }

  const locked = await isAlwaysLocked(env, s.e);
  const key = 'student:' + s.e;
  let rec = null;
  try { rec = JSON.parse((await env.STUDENTS.get(key)) || 'null'); } catch (e) {}
  rec = rec || { email: s.e, name: s.n, joins: 1 };
  const list = Array.isArray(rec.unlocked) ? rec.unlocked : [];
  for (const w of full ? WARGAMES : [wargame]) if (!list.includes(w.id)) list.push(w.id);
  if (!locked) { rec.unlocked = list; await env.STUDENTS.put(key, JSON.stringify(rec)); } // always-locked emails: nothing is remembered
  await logEvent(env, request, 'unlock', { e: s.e, n: s.n, w: wargame.id, all: full ? 1 : 0 });
  // Also hand the browser a short-lived signed pass, so the wargame opens right away even before KV catches up everywhere.
  const ids = new Set(await accCookieIds(request, env, s.e));
  for (const w of full ? WARGAMES : [wargame]) ids.add(w.id);
  return json({ ok: true, id: wargame.id }, 200, { 'Set-Cookie': await accCookieHeader(env, s.e, [...ids]) });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
