var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker-src/_lib.js
var enc = new TextEncoder();
var COOKIE = "kz_student";
var SESSION_HOURS = 12;
function b64u(bytes) {
  let s = "";
  bytes.forEach((b) => s += String.fromCharCode(b));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64u, "b64u");
function unb64u(str) {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) str += "=";
  const bin = atob(str);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
__name(unb64u, "unb64u");
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
__name(hmac, "hmac");
async function sameStr(a, b) {
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(a))),
    crypto.subtle.digest("SHA-256", enc.encode(String(b)))
  ]);
  const xa = new Uint8Array(x), ya = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < xa.length; i++) d |= xa[i] ^ ya[i];
  return d === 0;
}
__name(sameStr, "sameStr");
async function sign(payload, secret) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  return body + "." + b64u(await hmac(secret, body));
}
__name(sign, "sign");
async function verify(token, secret) {
  if (!token || !secret || token.indexOf(".") < 1) return null;
  const [body, sig] = token.split(".");
  const good = b64u(await hmac(secret, body));
  if (!await sameStr(sig, good)) return null;
  try {
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    if (!p.exp || Date.now() > p.exp) return null;
    return p;
  } catch (e) {
    return null;
  }
}
__name(verify, "verify");
function getCookie(request, name) {
  const m = (request.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? m[1] : "";
}
__name(getCookie, "getCookie");
function cookieHeader(token, maxAge) {
  return `${COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
__name(cookieHeader, "cookieHeader");
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers }
  });
}
__name(json, "json");
async function requireStudent(request, env) {
  return verify(getCookie(request, COOKIE), env.SESSION_SECRET);
}
__name(requireStudent, "requireStudent");
function sameOrigin(request) {
  const o = request.headers.get("Origin");
  return !o || o === new URL(request.url).origin;
}
__name(sameOrigin, "sameOrigin");
var normCode = /* @__PURE__ */ __name((s) => String(s || "").trim().toUpperCase().replace(/\s+/g, ""), "normCode");
var WARGAMES = [
  { id: "taiwan-invasion", title: "Taiwan Invasion" },
  { id: "maro", title: "Mass Atrocity Response Operations" },
  { id: "cyberwar", title: "Zero Day: A Cyberwar between Russia and Ukraine" },
  { id: "counterinsurgency", title: "Counterinsurgency Operations: Operation Iraqi Freedom" },
  { id: "countdown", title: "Countdown: 18 Minutes" }
];

// worker-src/api/join.js
var MAX_FAILS = 10;
async function onRequestPost({ request, env }) {
  if (!env.SESSION_SECRET || !env.ACCESS_CODES) return json({ error: "Joining is not open yet." }, 503);
  if (!sameOrigin(request)) return json({ error: "Request not allowed." }, 403);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const rlKey = "rl:" + ip;
  const fails = env.STUDENTS ? parseInt(await env.STUDENTS.get(rlKey) || "0", 10) : 0;
  if (fails >= MAX_FAILS) return json({ error: "Too many attempts. Please wait 15 minutes and try again." }, 429);
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: "Please fill in every field." }, 400);
  }
  const email = String(body.email || "").trim().toLowerCase();
  const name = String(body.name || "").trim().replace(/\s+/g, " ");
  const code = normCode(body.code);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: "Please enter a valid email address." }, 400);
  if (name.length < 2 || name.length > 80) return json({ error: "Please enter your first and last name." }, 400);
  if (!code || code.length > 64) return json({ error: "Please enter your access code." }, 400);
  let ok = false;
  for (const c of env.ACCESS_CODES.split(",").map(normCode).filter(Boolean)) {
    if (await sameStr(code, c)) ok = true;
  }
  if (!ok) {
    if (env.STUDENTS) await env.STUDENTS.put(rlKey, String(fails + 1), { expirationTtl: 900 });
    return json({ error: "That access code is not valid. Check it with your instructor." }, 401);
  }
  if (env.STUDENTS) {
    const key = "student:" + email;
    let rec = null;
    try {
      rec = JSON.parse(await env.STUDENTS.get(key) || "null");
    } catch (e) {
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    await env.STUDENTS.put(key, JSON.stringify({
      email,
      name,
      first_joined: rec ? rec.first_joined : now,
      last_joined: now,
      joins: (rec ? rec.joins : 0) + 1
    }));
  }
  const token = await sign({ e: email, n: name, exp: Date.now() + SESSION_HOURS * 3600 * 1e3 }, env.SESSION_SECRET);
  return json({ ok: true, name }, 200, { "Set-Cookie": cookieHeader(token, SESSION_HOURS * 3600) });
}
__name(onRequestPost, "onRequestPost");

// worker-src/api/me.js
async function onRequestGet({ request, env }) {
  const s = await requireStudent(request, env);
  return s ? json({ ok: true, name: s.n, email: s.e }) : json({ ok: false }, 401);
}
__name(onRequestGet, "onRequestGet");

// worker-src/api/library.js
async function onRequestGet2({ request, env }) {
  const s = await requireStudent(request, env);
  if (!s) return json({ ok: false, error: "Please sign in first." }, 401);
  return json({ ok: true, name: s.n, wargames: WARGAMES.map((w) => ({ id: w.id, title: w.title, locked: true })) });
}
__name(onRequestGet2, "onRequestGet");

// worker-src/api/logout.js
async function onRequestPost2({ request }) {
  if (!sameOrigin(request)) return json({ error: "Request not allowed." }, 403);
  return json({ ok: true }, 200, { "Set-Cookie": cookieHeader("", 0) });
}
__name(onRequestPost2, "onRequestPost");

// worker-src/index.js
var routes = {
  "/api/join": { POST: onRequestPost },
  "/api/me": { GET: onRequestGet },
  "/api/library": { GET: onRequestGet2 },
  "/api/logout": { POST: onRequestPost2 }
};
var worker_src_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const route = routes[url.pathname.replace(/\/$/, "")];
      if (!route) return json({ error: "Not found." }, 404);
      const fn = route[request.method];
      if (!fn) return json({ error: "Method not allowed." }, 405);
      try {
        return await fn({ request, env, ctx });
      } catch (e) {
        return json({ error: "Something went wrong. Please try again." }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};

// ../.npm/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../.npm/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-y1bFSG/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_src_default;

// ../.npm/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-y1bFSG/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
