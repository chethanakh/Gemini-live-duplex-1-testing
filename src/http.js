export function send(res, status, body, type = 'text/plain') {
  res.writeHead(status, { 'content-type': type });
  res.end(body);
}

export const sendJson = (res, status, data) => send(res, status, JSON.stringify(data), 'application/json');
