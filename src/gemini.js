import { config } from './config.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/interactions';

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'x-goog-api-key': config.apiKey, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error([data].flat()[0]?.error?.message ?? res.statusText);
  return data;
}

export const createInteraction = body => post('', body);
export const createAuthToken = id => post(`/${id}/auth_tokens`, {});
