import { json, sameStr, WARGAMES } from '../_lib.js';

// Private report endpoint. Needs the ADMIN_TOKEN secret (Cloudflare Runtime secret). Anything else gets the same
// "Not found" an unknown address gets, so the endpoint does not advertise itself.
const nf = () => json({ error: 'Not found.' }, 404);

async function allEvents(env) {
  const out = [];
  let cursor;
  for (let i = 0; i < 40; i++) {
    const page = await env.STUDENTS.list({ prefix: 'ev:', cursor, limit: 1000 });
    for (const k of page.keys) if (k.metadata) out.push(k.metadata);
    if (page.list_complete) break;
    cursor = page.cursor;
  }
  return out;
}

function people(events) {
  const m = new Map();
  const titles = Object.fromEntries(WARGAMES.map((w) => [w.id, w.title]));
  for (const ev of events) {
    if (!ev.e) continue;
    let p = m.get(ev.e);
    if (!p) { p = { email: ev.e, name: ev.n || '', first_seen: ev.t, last_seen: ev.t, sign_ins: 0, wrong_codes: 0, unlocked: {}, opens: {}, first_open: {}, last_open: {}, countries: new Set(), devices: new Set() }; m.set(ev.e, p); }
    if (ev.n) p.name = ev.n;
    if (ev.t < p.first_seen) p.first_seen = ev.t;
    if (ev.t > p.last_seen) p.last_seen = ev.t;
    if (ev.c) p.countries.add(ev.c);
    if (ev.d) p.devices.add([ev.d, ev.o, ev.b].filter(Boolean).join('/'));
    if (ev.type === 'signin') p.sign_ins++;
    else if (ev.type === 'unlock_fail') p.wrong_codes++;
    else if (ev.type === 'unlock') { if (ev.all) WARGAMES.forEach((w) => { if (!p.unlocked[w.id]) p.unlocked[w.id] = ev.t; }); else if (!p.unlocked[ev.w]) p.unlocked[ev.w] = ev.t; }
    else if (ev.type === 'open') { p.opens[ev.w] = (p.opens[ev.w] || 0) + 1; if (!p.first_open[ev.w]) p.first_open[ev.w] = ev.t; p.last_open[ev.w] = ev.t; }
  }
  return [...m.values()].map((p) => ({ ...p, countries: [...p.countries], devices: [...p.devices], titles }));
}

const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCsv = (cols, rows) => [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';

async function allFeedback(env) {
  const out = [];
  let cursor;
  for (let i = 0; i < 10; i++) {
    const page = await env.STUDENTS.list({ prefix: 'fb:', cursor, limit: 1000 });
    for (const k of page.keys) { try { const v = JSON.parse((await env.STUDENTS.get(k.name)) || 'null'); if (v) out.push(v); } catch (e) {} }
    if (page.list_complete) break;
    cursor = page.cursor;
  }
  return out;
}

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_TOKEN || !env.STUDENTS) return nf();
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = 'rl:adm:' + ip;
  const fails = parseInt((await env.STUDENTS.get(rlKey)) || '0', 10);
  if (fails >= 10) return nf();
  const auth = request.headers.get('Authorization') || '';
  const given = auth.startsWith('Bearer ') ? auth.slice(7).trim() : (request.headers.get('X-Admin-Token') || '').trim();
  if (!given || !(await sameStr(given, String(env.ADMIN_TOKEN).trim()))) {
    await env.STUDENTS.put(rlKey, String(fails + 1), { expirationTtl: 900 });
    return nf();
  }

  const events = await allEvents(env);
  const ppl = people(events);
  const titles = Object.fromEntries(WARGAMES.map((w) => [w.id, w.title]));
  const url = new URL(request.url);
  const table = url.searchParams.get('table') || '';
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };

  const eventRows = events.map((e) => ({ time_utc: e.t, type: e.type, email: e.e || '', name: e.n || '', wargame: e.w ? titles[e.w] || e.w : '', unlocked_when_opened: e.type === 'open' ? (e.u ? 'yes' : 'no') : '', opened_all_games: e.all ? 'yes' : '', country: e.c || '', region: e.r || '', device: e.d || '', os: e.o || '', browser: e.b || '' }));
  const peopleRows = ppl.map((p) => ({ email: p.email, name: p.name, first_seen_utc: p.first_seen, last_seen_utc: p.last_seen, sign_ins: p.sign_ins, wrong_codes: p.wrong_codes, games_unlocked: Object.keys(p.unlocked).length, total_opens: Object.values(p.opens).reduce((a, b) => a + b, 0), countries: p.countries.join(' '), devices: p.devices.join(' ') }));
  const playRows = [];
  for (const p of ppl) for (const w of WARGAMES) {
    if (p.unlocked[w.id] || p.opens[w.id]) playRows.push({ email: p.email, name: p.name, wargame: w.title, unlocked_utc: p.unlocked[w.id] || '', opens: p.opens[w.id] || 0, first_open_utc: p.first_open[w.id] || '', last_open_utc: p.last_open[w.id] || '' });
  }

  if (url.searchParams.get('format') === 'csv') {
    const t = { events: eventRows, people: peopleRows, plays: playRows }[table];
    if (!t) return nf();
    const cols = Object.keys(t[0] || { note: '' });
    return new Response(toCsv(cols, t), { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8' } });
  }
  if (url.searchParams.get('table') === 'feedback') return json({ generated_utc: new Date().toISOString(), feedback: await allFeedback(env) }, 200, headers);
  return json({ generated_utc: new Date().toISOString(), events: eventRows, people: peopleRows, plays: playRows }, 200, headers);
}
export const onRequest = nf;
