// Cloudflare Worker entry: handles /api/* and serves the static site for everything else.
import * as join from './api/join.js';
import * as me from './api/me.js';
import * as library from './api/library.js';
import * as logout from './api/logout.js';
import * as unlock from './api/unlock.js';
import * as visit from './api/visit.js';
import * as admin from './api/admin.js';
import { json, WARGAMES } from './_lib.js';

const routes = {
  '/api/join': { POST: join.onRequestPost },
  '/api/me': { GET: me.onRequestGet },
  '/api/library': { GET: library.onRequestGet },
  '/api/logout': { POST: logout.onRequestPost },
  '/api/unlock': { POST: unlock.onRequestPost },
  '/api/visit': { POST: visit.onRequestPost },
  '/api/admin/export': { GET: admin.onRequestGet },
  '/api/wargames-count': { GET: () => json({ count: WARGAMES.length }) },
};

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
    return env.ASSETS.fetch(request);
  },
};
