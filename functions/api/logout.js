import { json, cookieHeader, sameOrigin } from '../_lib.js';

export async function onRequestPost({ request }) {
  if (!sameOrigin(request)) return json({ error: 'Request not allowed.' }, 403);
  return json({ ok: true }, 200, { 'Set-Cookie': cookieHeader('', 0) });
}
export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
