export async function api(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch('/api/' + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Connection lost. Reconnect and retry.');
  }
  const data = await response
    .json()
    .catch(() => ({ error: 'The server returned an unreadable response.' }));
  if (!response.ok)
    throw Object.assign(new Error(data.error || 'Request failed.'), { status: response.status });
  return data;
}
export const duration = (ms) => {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
};
export const date = (value, zone) =>
  new Date(value).toLocaleString(undefined, {
    timeZone: zone,
    dateStyle: 'medium',
    timeStyle: 'short',
  });
export const go = (page, params = {}) => {
  location.hash = page + '?' + new URLSearchParams(params);
};
