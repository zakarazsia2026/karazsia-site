import { json, logEvent, requireStudent, sameOrigin, WARGAMES } from '../_lib.js';

// Player feedback from the end-of-game "Feedback" page. Every message is saved in KV first (so nothing is lost), then
// emailed to the instructor if the optional FEEDBACK_EMAIL binding (Cloudflare Email Routing) and FEEDBACK_TO /
// FEEDBACK_FROM variables are set. The destination addresses live only in Cloudflare variables, never in this repo.
const clean = (s, n) => String(s || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const hdr = (s) => String(s || '').replace(/[\r\n]+/g, ' ').slice(0, 200);
const b64 = (s) => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 0x8000) o += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(o).replace(/.{1,76}/g, '$&\r\n'); };

export async function emailIt(env, subject, text, fromName) {
  const to = String(env.FEEDBACK_TO || '').split(/[,;\s]+/).filter(Boolean);
  const from = String(env.FEEDBACK_FROM || '').trim();
  if (!env.FEEDBACK_EMAIL || !to.length || !from) return false;
  const { EmailMessage } = await import('cloudflare:email');
  const results = await Promise.all(to.map(async (addr) => {
    const raw = ['From: ' + hdr(fromName || 'Wargame feedback') + ' <' + hdr(from) + '>', 'To: ' + hdr(addr), 'Subject: =?UTF-8?B?' + btoa(String.fromCharCode(...new TextEncoder().encode(subject))) + '?=', 'Date: ' + new Date().toUTCString(), 'Message-ID: <' + crypto.randomUUID() + '@' + hdr(from).split('@')[1] + '>', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', b64(text)].join('\r\n');
    try { await env.FEEDBACK_EMAIL.send(new EmailMessage(from, addr, raw)); return true; } catch (e) { return false; }
  }));
  return results.some(Boolean);
}

export async function onRequestPost({ request, env, ctx }) {
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  const s = await requireStudent(request, env);
  if (!s) return json({ error: 'Please sign in again to send feedback.' }, 401);
  let body = {};
  try { body = await request.json(); } catch (e) {}
  const text = clean(body.text, 4000);
  if (text.length < 3) return json({ error: 'Please type your comments before sending.' }, 400);
  const w = WARGAMES.find((x) => x.id === String(body.id || ''));
  const title = w ? w.title : 'Wargame';
  const t = new Date().toISOString();
  if (env.STUDENTS) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const rl = 'rl:fb:' + s.e + ':' + ip;
    const n = parseInt((await env.STUDENTS.get(rl)) || '0', 10);
    if (n >= 8) return json({ error: 'You have sent several messages in a short time. Please try again later.' }, 429);
    // Save the comment and the rate-limit counter at the same time.
    try {
      await Promise.all([
        env.STUDENTS.put('fb:' + t + ':' + Math.random().toString(36).slice(2, 6), JSON.stringify({ t, w: w ? w.id : '', e: s.e, n: s.n || '', text })),
        env.STUDENTS.put(rl, String(n + 1), { expirationTtl: 3600 }),
      ]);
    } catch (e) { return json({ error: 'Your comments could not be saved. Please try again.' }, 500); }
  }
  // Emailing and logging continue after the player already has their answer.
  const after = (async () => {
    let sent = false;
    try { sent = await emailIt(env, 'Feedback on ' + title + (s.n ? ' from ' + hdr(s.n) : ''), 'Simulation: ' + title + '\nFrom: ' + (s.n || '(no name)') + ' <' + s.e + '>\nSent: ' + new Date().toUTCString() + '\n\n' + text + '\n'); } catch (e) {}
    await logEvent(env, request, 'feedback', { e: s.e, n: s.n, w: w ? w.id : '', u: sent ? 1 : 0 });
  })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(after); else await after;
  return json({ ok: true });
}
export const onRequest = () => json({ error: 'Not found.' }, 404);
