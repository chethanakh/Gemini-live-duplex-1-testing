import { sendJson } from './http.js';
import { createSession } from './session.js';
import { serveStatic } from './static.js';

const routes = { 'POST /api/session': createSession };

export async function route(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost');
  const handler = routes[`${req.method} ${pathname}`];
  if (!handler) return serveStatic(res, pathname);
  try {
    sendJson(res, 200, await handler(req));
  } catch (err) {
    console.error(err);
    sendJson(res, 502, { error: err.message });
  }
}
