// Shared helpers for the student sign-in functions (Cloudflare Pages Functions).
const enc = new TextEncoder();
export const COOKIE = 'kz_student';
export const SESSION_HOURS = 12;

function b64u(bytes) {
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const bin = atob(str);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
// Constant-time string comparison (both sides are hashed first so lengths match).
export async function sameStr(a, b) {
  const [x, y] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(a))),
    crypto.subtle.digest('SHA-256', enc.encode(String(b))),
  ]);
  const xa = new Uint8Array(x), ya = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < xa.length; i++) d |= xa[i] ^ ya[i];
  return d === 0;
}
export async function sign(payload, secret) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  return body + '.' + b64u(await hmac(secret, body));
}
export async function verify(token, secret) {
  if (!token || !secret || token.indexOf('.') < 1) return null;
  const [body, sig] = token.split('.');
  const good = b64u(await hmac(secret, body));
  if (!(await sameStr(sig, good))) return null;
  try {
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    if (!p.exp || Date.now() > p.exp) return null;
    return p;
  } catch (e) {
    return null;
  }
}
export function getCookie(request, name) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : '';
}
export function cookieHeader(token, maxAge) {
  return `${COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });
}
// Returns the signed-in student ({e: email, n: name}) or null.
export async function requireStudent(request, env) {
  return verify(getCookie(request, COOKIE), env.SESSION_SECRET);
}
// POSTs must come from this site.
export function sameOrigin(request) {
  const o = request.headers.get('Origin');
  return !o || o === new URL(request.url).origin;
}
// Collects comma-separated codes from env variables named <base> or <base>_<GROUP>.
// e.g. base 'SESSION_CODE_MARO' reads SESSION_CODE_MARO, SESSION_CODE_MARO_STUDENTS, SESSION_CODE_MARO_PUBLIC.
export function codeSets(env, base) {
  const re = new RegExp('^' + base + '(?:_(.+))?$', 'i');
  const out = [];
  for (const k of Object.keys(env)) {
    const m = re.exec(k);
    if (!m || typeof env[k] !== 'string') continue;
    const codes = env[k].split(',').map(normCode).filter(Boolean);
    if (codes.length) out.push({ role: (m[1] || 'general').toLowerCase(), codes });
  }
  return out;
}
export const sessionBase = (id) => 'SESSION_CODE_' + id.toUpperCase().replace(/-/g, '_');
export const normCode = (s) => String(s || '').trim().toUpperCase().replace(/\s+/g, '');

// The wargames shown (locked) in the student library. Add new ones here.
export const WARGAMES = [
  { id: 'taiwan-invasion', title: 'Taiwan Invasion' },
  { id: 'college-readiness', title: 'The College Readiness Assessment' },
  { id: 'maro', title: 'Mass Atrocity Response Operations' },
  { id: 'cyberwar', title: 'Zero Day: A Cyberwar between Russia and Ukraine' },
  { id: 'counterinsurgency', title: 'Counterinsurgency Operations: Operation Iraqi Freedom' },
  { id: 'countdown', title: 'Countdown: 18 Minutes' },
];

// ---- Private activity log (read only through /api/admin/export with the ADMIN_TOKEN secret) ----
// Each event is one KV key "ev:<ISO time>:<rand>" whose small JSON lives in the key's metadata, so the export can read
// hundreds of events with a few list calls. No IP address and no typed codes are stored.
export function clientInfo(request) {
  const ua = request.headers.get('User-Agent') || '';
  const cf = request.cf || {};
  const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : '';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
  const device = /iPad|Tablet/.test(ua) ? 'tablet' : /Mobi|iPhone|Android/.test(ua) ? 'mobile' : 'desktop';
  return { c: cf.country || '', r: cf.region || '', d: device, b: browser, o: os };
}
export async function logEvent(env, request, type, fields) {
  if (!env.STUDENTS) return;
  const t = new Date().toISOString();
  const meta = { t, type, ...clientInfo(request), ...fields };
  if (meta.n) meta.n = String(meta.n).slice(0, 80);
  if (meta.e) meta.e = String(meta.e).slice(0, 254);
  try {
    await env.STUDENTS.put('ev:' + t + ':' + Math.random().toString(36).slice(2, 6), '1', { metadata: meta });
  } catch (e) {}
}

// Short-lived signed cookie that carries wargames a student has just unlocked, so access works the instant the code is
// accepted (the roster in KV can take up to a minute to show the change at every Cloudflare location).
export const ACC_COOKIE = 'kz_acc';
export const ACC_MINUTES = 15;
export async function accCookieIds(request, env, email) {
  const p = await verify(getCookie(request, ACC_COOKIE), env.SESSION_SECRET);
  return p && p.e === email && Array.isArray(p.u) ? p.u : [];
}
export async function accCookieHeader(env, email, ids) {
  const token = await sign({ e: email, u: ids, exp: Date.now() + ACC_MINUTES * 60 * 1000 }, env.SESSION_SECRET);
  return `${ACC_COOKIE}=${token}; Path=/; Max-Age=${ACC_MINUTES * 60}; HttpOnly; Secure; SameSite=Lax`;
}
// True when the signed-in student may use a wargame: signed in with the master code, or entered that wargame's access code.
export async function hasAccess(env, s, id, request) {
  if (!s) return false;
  const locked = await isAlwaysLocked(env, s.e);
  if (s.m && !locked) return true;
  if (request && (await accCookieIds(request, env, s.e)).includes(id)) return true;
  if (locked || !env.STUDENTS) return false;
  try {
    const rec = JSON.parse((await env.STUDENTS.get('student:' + s.e)) || 'null');
    return !!(rec && Array.isArray(rec.unlocked) && rec.unlocked.includes(id));
  } catch (e) {
    return false;
  }
}

// Always-locked sign-ins: for these emails, wargames never stay unlocked. Each sign-in starts fully locked, nothing is
// saved to the roster, and an access code must be typed every time (the unlock then lasts only ACC_MINUTES).
// The list holds SHA-256 fingerprints, not addresses. More emails can be added in the Cloudflare variable ALWAYS_LOCKED_EMAILS (comma-separated).
const LOCKED_HASHES = ['dc8b6617eb795185f95bdd11ce888d121575f48c34556ee8ee7599f0fcaee4db'];
export async function isAlwaysLocked(env, email) {
  const e = String(email || '').trim().toLowerCase();
  if (!e) return false;
  if (String(env.ALWAYS_LOCKED_EMAILS || '').toLowerCase().split(',').map((x) => x.trim()).includes(e)) return true;
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e));
  const hex = [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return LOCKED_HASHES.includes(hex);
}
export function clearAccCookie() {
  return `${ACC_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}
