// Cloudflare Worker entry: handles /api/* and serves the static site for everything else.
import * as join from './api/join.js';
import * as me from './api/me.js';
import * as library from './api/library.js';
import * as logout from './api/logout.js';
import * as unlock from './api/unlock.js';
import { json } from './_lib.js';

const routes = {
  '/api/join': { POST: join.onRequestPost },
  '/api/me': { GET: me.onRequestGet },
  '/api/library': { GET: library.onRequestGet },
  '/api/logout': { POST: logout.onRequestPost },
  '/api/unlock': { POST: unlock.onRequestPost },
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/_diag') {
      const k = Object.keys(env);
      return json({ keys: k.length, sessionSecret: !!env.SESSION_SECRET, masterCode: !!env.MASTER_CODE, kv: !!env.STUDENTS, names: k.filter((n) => n !== 'ASSETS' && n !== 'STUDENTS').map((n) => n.replace(/_(PUBLIC|STUDENTS)(_\d+)?$/, '_*')) });
    }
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
    return env.ASSETS.fetch(request);
  },
};
