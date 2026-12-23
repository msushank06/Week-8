// JWT is held in memory rather than localStorage, reducing exposure to XSS.
let token = null;
let onUnauthorized = () => {};

export function setToken(value) { token = value; }
export function setUnauthorizedHandler(handler) { onUnauthorized = handler; }

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized();
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data;
}
