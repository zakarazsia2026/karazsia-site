import { json, requireStudent, sameStr, sameOrigin, normCode, codeSets, sessionBase, WARGAMES } from '../_lib.js';

const MAX_FAILS = 10; // wrong session codes allowed per IP per 15 minutes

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
  try { body = await request.json(); } catch (e) { return json({ error: 'Please enter a session code.' }, 400); }
  const wargame = WARGAMES.find((w) => w.id === String(body.id || ''));
  const code = normCode(body.code);
  if (!wargame) return json({ error: 'Unknown wargame.' }, 400);
  if (!code || code.length > 64) return json({ error: 'Please enter a session code.' }, 400);

  const sets = codeSets(env, sessionBase(wargame.id));
  if (!sets.length) return json({ error: 'This wargame has no session code yet. Check with your instructor.' }, 503);
  let ok = false;
  for (const set of sets) for (const c of set.codes) if (await sameStr(code, c)) ok = true;
  if (!ok) {
    await env.STUDENTS.put(rlKey, String(fails + 1), { expirationTtl: 900 });
    return json({ error: 'That session code is not valid for this wargame.' }, 401);
  }

  const key = 'student:' + s.e;
  let rec = null;
  try { rec = JSON.parse((await env.STUDENTS.get(key)) || 'null'); } catch (e) {}
  rec = rec || { email: s.e, name: s.n, joins: 1 };
  const list = Array.isArray(rec.unlocked) ? rec.unlocked : [];
  if (!list.includes(wargame.id)) list.push(wargame.id);
  rec.unlocked = list;
  await env.STUDENTS.put(key, JSON.stringify(rec));
  return json({ ok: true, id: wargame.id });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
