import { NativeModules, Platform } from 'react-native';

function detectDefaultBaseUrl() {
  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
      if (match && match[1]) {
        const host = match[1];
        if (host !== 'localhost' && host !== '127.0.0.1') {
          return `http://${host}:4000/api`;
        }
      }
    }
  } catch (_err) {
    // Fallback below
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:4000/api';
  }
  return 'http://localhost:4000/api';
}

let customBaseUrl = detectDefaultBaseUrl();

export function getApiBaseUrl() {
  return customBaseUrl;
}

export function setApiBaseUrl(url) {
  const cleaned = String(url || '').trim().replace(/\/+$/, '');
  if (cleaned) {
    customBaseUrl = cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
  }
}

async function request(path, options = {}) {
  const url = `${customBaseUrl}${path}`;
  // Stop waiting after 8 seconds so the screen shows an error instead of loading forever
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options,
      signal: controller.signal
    });
  } catch (_err) {
    throw new Error(`Cannot reach server at ${customBaseUrl}. Is the server running and is the phone on the same Wi-Fi?`);
  } finally {
    clearTimeout(timer);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  getHome: () => request('/home'),
  getMenu: (category = 'All', q = '') => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (q && q.trim()) params.set('q', q.trim());
    const qs = params.toString();
    return request(`/menu${qs ? `?${qs}` : ''}`);
  },
  getMenuItem: (id) => request(`/menu/${id}`),
  getOrdersAndLoyalty: (phone) => request(`/orders?phone=${encodeURIComponent(phone)}`),
  createOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getFavorites: (phone) => request(`/favorites?phone=${encodeURIComponent(phone)}`),
  toggleFavorite: (phone, menuItemId) =>
    request('/favorites/toggle', {
      method: 'POST',
      body: JSON.stringify({ phone, menuItemId })
    }),
  sendInquiry: (payload) =>
    request('/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
};
