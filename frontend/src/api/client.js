const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '').replace(/\/api$/, '');

export const DEFAULT_AVATAR = '/images/profile.svg';

export function getImageUrl(photoUrl) {
  if (!photoUrl) return DEFAULT_AVATAR;
  if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) {
    return photoUrl;
  }
  return `${API_BASE}/uploads/${photoUrl}`;
}

export function getToken() {
  return localStorage.getItem('ayurdiet_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('ayurdiet_token', token);
  } else {
    localStorage.removeItem('ayurdiet_token');
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error('Could not reach the server. If the demo is starting up, wait a minute and try again.');
  }

  if (response.status === 401 && token && token === getToken() && path !== '/api/auth/login') {
    setToken(null);
    window.dispatchEvent(new Event('ayurdiet-session-ended'));
  }
  if (response.status >= 500) {
    throw new Error('The server is temporarily unavailable. Wait a minute and try again.');
  }

  if (options.responseType === 'blob') {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.blob();
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Unexpected server response. Check the API address or try again after the server starts.');
    }
  }

  if (!response.ok) {
    const err = new Error((data && data.error) || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export async function downloadDietPlanPdf(planId, userName = 'User') {
  const blob = await apiRequest(`/api/diet-plans/${planId}/download`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Ayurvedic-Diet-Plan-${userName}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

