import { json, logEvent, sameOrigin } from '../_lib.js';
import { emailIt } from './feedback.js';

// Consulting inquiries (the "Hire me" / "Pro bono" pop-up on the Consulting page). Public form, so: same-origin only,
// a hidden honeypot field, and a per-IP rate limit. Every inquiry is saved in KV first, then emailed to the same
// recipients as the feedback form (FEEDBACK_TO / FEEDBACK_FROM Cloudflare variables; never stored in this repo).
const clean = (s, n) => String(s || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const hdr = (s) => String(s || '').replace(/[\r\n]+/g, ' ').slice(0, 200);
const TYPES = ['Wargame or simulation', 'Program evaluation', 'Research on mass atrocity prevention', 'Pro bono request', 'Other'];

export async function onRequestPost({ request, env, ctx }) {
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  let b = {};
  try { b = await request.json(); } catch (e) {}
  if (clean(b.website, 50)) return json({ ok: true }); // honeypot: bots fill this in
  const name = clean(b.name, 120), org = clean(b.org, 160), email = clean(b.email, 160);
  const type = TYPES.includes(b.type) ? b.type : 'Other';
  const about = clean(b.about, 4000), timeline = clean(b.timeline, 300), budget = clean(b.budget, 300);
  if (!name) return json({ error: 'Please enter your name.', field: 'name' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'Please enter a valid email address.', field: 'email' }, 400);
  if (about.length < 5) return json({ error: 'Please describe the decision or program in a few words.', field: 'about' }, 400);
  const t = new Date().toISOString();
  if (env.STUDENTS) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const rl = 'rl:inq:' + ip;
    const n = parseInt((await env.STUDENTS.get(rl)) || '0', 10);
    if (n >= 5) return json({ error: 'You have sent several inquiries in a short time. Please try again later.' }, 429);
    try {
      await Promise.all([
        env.STUDENTS.put('inq:' + t + ':' + Math.random().toString(36).slice(2, 6), JSON.stringify({ t, name, org, email, type, about, timeline, budget })),
        env.STUDENTS.put(rl, String(n + 1), { expirationTtl: 3600 }),
      ]);
    } catch (e) { return json({ error: 'Your inquiry could not be saved. Please try again.' }, 500); }
  }
  const after = (async () => {
    let sent = false;
    const body = 'Type: ' + type + '\nName: ' + name + '\nOrganization: ' + (org || '(none)') + '\nEmail: ' + email + '\nTimeline: ' + (timeline || '(not given)') + '\nEstimated budget: ' + (budget || '(not given)') + '\nSent: ' + new Date().toUTCString() + '\n\nThe decision or program:\n' + about + '\n';
    try { sent = await emailIt(env, 'Consulting inquiry (' + type + ') from ' + hdr(name), body, 'Consulting inquiry'); } catch (e) {}
    await logEvent(env, request, 'inquiry', { n: name, t: type, u: sent ? 1 : 0 });
  })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(after); else await after;
  return json({ ok: true });
}
export const onRequest = () => json({ error: 'Not found.' }, 404);
