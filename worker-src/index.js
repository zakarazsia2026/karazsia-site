// Cloudflare Worker entry: handles /api/* and serves the static site for everything else.
import * as join from './api/join.js';
import * as me from './api/me.js';
import * as library from './api/library.js';
import * as logout from './api/logout.js';
import * as unlock from './api/unlock.js';
import * as visit from './api/visit.js';
import * as admin from './api/admin.js';
import * as instructor from './api/instructor.js';
import * as game from './api/game.js';
import * as intro from './api/intro.js';
import * as feedback from './api/feedback.js';
import * as inquiry from './api/inquiry.js';
import { json, WARGAMES, requireStudent, hasAccess } from './_lib.js';

const routes = {
  '/api/join': { POST: join.onRequestPost },
  '/api/me': { GET: me.onRequestGet },
  '/api/library': { GET: library.onRequestGet },
  '/api/logout': { POST: logout.onRequestPost },
  '/api/unlock': { POST: unlock.onRequestPost },
  '/api/visit': { POST: visit.onRequestPost },
  '/api/instructor': { GET: instructor.onRequestGet, POST: instructor.onRequestPost },
  '/api/feedback': { POST: feedback.onRequestPost },
  '/api/inquiry': { POST: inquiry.onRequestPost },
  '/api/intro': { GET: intro.onRequestGet, POST: intro.onRequestPost },
  '/api/game': { GET: game.onRequestGet, POST: game.onRequestPost },
  '/api/admin/export': { GET: admin.onRequestGet },
  '/api/wargames-count': { GET: () => json({ count: WARGAMES.length }) },
};

// Files under /assets/ that belong to a wargame. A new wargame's briefing video or PDFs must match this pattern (and be listed in wrangler.jsonc run_worker_first) to be locked.
const GATED_ASSET = /^\/assets\/(Taiwan_Invasion_|College_Readiness_|MARO_|Counterinsurgency_|Countdown_|Zero_Day_)[^/]*\.(mp4|pdf)$/i;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const route = routes[url.pathname.replace(/\/$/, '')];
      if (!route) return json({ error: 'Not found.' }, 404);
      const fn = route[request.method];
      if (!fn) return json({ error: 'Method not allowed.' }, 405);
      try {
        return await fn({ request, env, ctx });
      } catch (e) {
        return json({ error: 'Something went wrong. Please try again.' }, 500);
      }
    }
    if (url.pathname.startsWith('/instructor-files/')) {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
      if (!(await instructor.isInstructor(request, env))) {
        return new Response('<!doctype html><meta charset="utf-8"><title>Instructor access</title><p style="font:16px system-ui;margin:3rem auto;max-width:34rem">These materials need the instructor code. <a href="/#taiwan-invasion">Go back to the Taiwan Invasion page</a> and choose "Instructors only" to enter it.</p>', { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
      }
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set('Cache-Control', 'private, no-store');
      out.headers.set('X-Robots-Tag', 'noindex');
      return out;
    }
    if (GATED_ASSET.test(url.pathname)) {
      // Wargame briefing videos and PDFs: only a signed-in student gets the file (same sign-in as the wargame pages).
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
      const s = await requireStudent(request, env);
      if (!s) {
        const dest = request.headers.get('Sec-Fetch-Dest') || '';
        if (dest === 'document' || dest === 'iframe' || dest === 'embed' || dest === 'object') {
          return new Response(null, { status: 302, headers: { Location: '/#play-wargames', 'Cache-Control': 'no-store' } });
        }
        return new Response('Sign in on the Play the Wargames page first.', { status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
      }
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set('Cache-Control', 'private, no-store');
      out.headers.set('X-Robots-Tag', 'noindex');
      return out;
    }
    if (url.pathname.startsWith('/play/')) {
      // Digital wargames: only a signed-in student who has unlocked that wargame gets the page and its files.
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
      const gameId = url.pathname.split('/')[2] || '';
      const s = await requireStudent(request, env);
      if (!WARGAMES.some((w) => w.id === gameId) || !(await hasAccess(env, s, gameId, request))) {
        if (request.headers.get('Sec-Fetch-Dest') === 'iframe') {
          return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Locked</title><body style="margin:0;background:#0b1f3f;color:#f5f7fb;font:17px/1.6 system-ui,sans-serif"><div style="max-width:34rem;margin:3rem auto;padding:0 1.5rem"><h1 style="font-family:Georgia,serif">This wargame is locked</h1><p>Sign in and enter your access code on the card in the Wargames &amp; Simulations Library, then come back to this tab.</p><p><a style="color:#ff6b73" target="_top" href="/#student-library">Go to the Wargames &amp; Simulations Library</a></p></div>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
        }
        return new Response(null, { status: 302, headers: { Location: '/#student-library', 'Cache-Control': 'no-store' } });
      }
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      // The game page stays uncached (access is checked on every load); its versioned scripts, styles and images can be kept by the browser.
      const cacheable = /\.(js|css|png|jpe?g|svg|webp|woff2?)$/i.test(url.pathname);
      out.headers.set('Cache-Control', cacheable ? 'private, max-age=86400' : 'private, no-store');
      out.headers.set('X-Robots-Tag', 'noindex');
      return out;
    }
    return env.ASSETS.fetch(request);
  },
};
