import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { send } from './http.js';

const ROOT = join(import.meta.dirname, '..', 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

export async function serveStatic(res, pathname) {
  const file = normalize(join(ROOT, pathname === '/' ? 'index.html' : pathname));
  if (!file.startsWith(ROOT)) return send(res, 403, 'Forbidden');
  try {
    send(res, 200, await readFile(file), TYPES[extname(file)]);
  } catch {
    send(res, 404, 'Not found');
  }
}
