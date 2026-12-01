const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const TOKEN_STORAGE_KEY = 'sembakotrack_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  return (
    localStorage.getItem(TOKEN_STORAGE_KEY) ||
    sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
    null
  );
}

export function setStoredToken(token, rememberMe = true) {
  clearStoredToken();
  if (!token) return;
  if (rememberMe) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function api(path, options = {}) {
  const { skipAuthRedirect = false, headers = {}, ...restOptions } = options;
  const token = getStoredToken();

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...restOptions,
      credentials: 'include',
      headers: requestHeaders,
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Periksa koneksi backend.');
  }

  let body = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    body = await response.json().catch(() => null);
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuthRedirect && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    const error = new Error(body?.message ?? 'Permintaan gagal diproses.');
    error.status = response.status;
    throw error;
  }

  return body;
}
