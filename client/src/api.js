// Fetch wrapper: attaches the access token and silently refreshes it on 401
const BASE = '/api';
const get = (k) => localStorage.getItem(k);

export const saveTokens = ({ accessToken, refreshToken }) => {
  localStorage.setItem('mm_access', accessToken);
  localStorage.setItem('mm_refresh', refreshToken);
};
export const clearTokens = () => {
  localStorage.removeItem('mm_access');
  localStorage.removeItem('mm_refresh');
};
export const hasToken = () => !!get('mm_access');

let refreshing = null;
async function refreshTokens() {
  const refreshToken = get('mm_refresh');
  if (!refreshToken) throw new Error('No refresh token');
  const res = await fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) throw new Error('Session expired');
  saveTokens(await res.json());
}

export async function api(path, { method = 'GET', body } = {}) {
  const call = () =>
    fetch(`${BASE}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(get('mm_access') ? { Authorization: `Bearer ${get('mm_access')}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

  let res = await call();
  if (res.status === 401 && get('mm_refresh') && !path.startsWith('/auth/')) {
    try {
      refreshing = refreshing || refreshTokens().finally(() => (refreshing = null));
      await refreshing;
      res = await call();
    } catch {
      clearTokens();
      window.dispatchEvent(new Event('mm-logout'));
    }
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
