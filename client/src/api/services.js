import { API_BASE_URL, api } from './client';

export const authApi = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data.data.user;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data.data.user;
  },
  async logout() {
    await api.post('/auth/logout');
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },
};

export const productsApi = {
  async list(params = {}) {
    const { data } = await api.get('/products', { params });
    return { data: data.data, meta: data.meta };
  },
  async get(idOrSlug) {
    const { data } = await api.get(`/products/${encodeURIComponent(idOrSlug)}`);
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/products', payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data.data;
  },
  async remove(id) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
};

export const categoriesApi = {
  async list() {
    const { data } = await api.get('/categories');
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/categories', payload);
    return data.data;
  },
};

export const uploadsApi = {
  async images(files) {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    const { data } = await api.post('/uploads/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
    });
    return data.data.files;
  },
};

export const analyticsApi = {
  async summary() {
    const { data } = await api.get('/analytics/summary');
    return data.data;
  },
  async clicks(days = 30) {
    const { data } = await api.get('/analytics/clicks', { params: { days } });
    return data.data;
  },
  async views(days = 30) {
    const { data } = await api.get('/analytics/views', { params: { days } });
    return data.data;
  },
};

/**
 * Engagement tracking is fire-and-forget: it must never delay or block a
 * visitor from reaching a partner store.
 */
function sendBeacon(path, payload = {}) {
  const url = `${API_BASE_URL}${path}`;
  try {
    const body = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(url, body)) {
      return;
    }
  } catch {
    // Fall through to fetch below.
  }

  fetch(url, {
    method: 'POST',
    credentials: 'include',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

export function trackClick(productId, store) {
  sendBeacon(`/products/${productId}/click`, { store });
}

export function trackView(productId) {
  sendBeacon(`/products/${productId}/view`, {});
}
