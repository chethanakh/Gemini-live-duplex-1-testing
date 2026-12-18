export async function createSession() {
  const res = await fetch('/api/session', { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
