import { api } from './client';

export function loginRequest(credentials) {
  return api('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    skipAuthRedirect: true,
  });
}

export function getLoginHighlightsRequest() {
  return api('/auth/login-highlights', {
    method: 'GET',
    skipAuthRedirect: true,
  });
}

export function logoutRequest() {
  return api('/auth/logout', {
    method: 'POST',
    skipAuthRedirect: true,
  });
}

export function getMeRequest() {
  return api('/auth/me', {
    method: 'GET',
    skipAuthRedirect: true,
  });
}
