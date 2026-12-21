import { json, requireStudent, sameOrigin, hasAccess } from '../_lib.js';

// Saved progress for single-player digital wargames. One KV record per student per game:
//   game:<id>:<email> -> { current: <run in progress or null>, history: [<finished runs, newest first>] }
const GAMES = ['college-readiness'];
const MAX_RUN_BYTES = 100000; // room for the optional small student photo
const MAX_HISTORY = 25;

const key = (id, email) => 'game:' + id + ':' + email;
async function read(env, id, email) {
  try {
    const rec = JSON.parse((await env.STUDENTS.get(key(id, email))) || 'null');
    if (rec && typeof rec === 'object') return { current: rec.current || null, history: Array.isArray(rec.history) ? rec.history : [] };
  } catch (e) {}
  return { current: null, history: [] };
}
function cleanRun(run) {
  if (!run || typeof run !== 'object' || Array.isArray(run)) return null;
  const s = JSON.stringify(run);
  if (s.length > MAX_RUN_BYTES) return null;
  return JSON.parse(s);
}

export async function onRequestGet({ request, env }) {
  const s = await requireStudent(request, env);
  if (!s) return json({ ok: false, error: 'Please sign in first.' }, 401);
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!GAMES.includes(id)) return json({ ok: false, error: 'Unknown game.' }, 404);
  if (!(await hasAccess(env, s, id, request))) return json({ ok: false, error: 'This wargame is locked.' }, 403);
  if (!env.STUDENTS) return json({ ok: false, error: 'Saving is not available yet.' }, 503);
  const rec = await read(env, id, s.e);
  return json({ ok: true, name: s.n, current: rec.current, history: rec.history });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: 'Request not allowed.' }, 403);
  const s = await requireStudent(request, env);
  if (!s) return json({ ok: false, error: 'Please sign in first.' }, 401);
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Bad request.' }, 400); }
  const id = String(body.id || '');
  if (!GAMES.includes(id)) return json({ ok: false, error: 'Unknown game.' }, 404);
  if (!(await hasAccess(env, s, id, request))) return json({ ok: false, error: 'This wargame is locked.' }, 403);
  if (!env.STUDENTS) return json({ ok: false, error: 'Saving is not available yet.' }, 503);

  const rec = await read(env, id, s.e);
  const action = String(body.action || '');
  if (action === 'save') {
    const run = cleanRun(body.run);
    if (!run) return json({ ok: false, error: 'That save is too large or invalid.' }, 400);
    rec.current = run;
  } else if (action === 'complete') {
    const run = cleanRun(body.run);
    if (!run) return json({ ok: false, error: 'That save is too large or invalid.' }, 400);
    run.completedAt = new Date().toISOString();
    rec.history = [run].concat(rec.history.filter((r) => r && r.id !== run.id)).slice(0, MAX_HISTORY);
    rec.current = null;
  } else if (action === 'discard') {
    rec.current = null;
  } else if (action === 'delete_run') {
    const rid = String(body.runId || '');
    rec.history = rec.history.filter((r) => r && r.id !== rid);
  } else {
    return json({ ok: false, error: 'Unknown action.' }, 400);
  }
  await env.STUDENTS.put(key(id, s.e), JSON.stringify(rec));
  return json({ ok: true, savedAt: new Date().toISOString() });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
