import { api } from './client';

export const dashboardApi = {
  getSummary: () => api('/dashboard/summary'),
};

export const productsApi = {
  search: (q, limit = 6) =>
    api(`/products/search?q=${encodeURIComponent(q)}&limit=${limit}`),
  list: ({ category = '', status = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (category && category !== 'Semua') params.set('category', category);
    if (status && status !== 'Semua Status') params.set('status', status);
    if (search) params.set('search', search);
    const qs = params.toString();
    return api(`/products${qs ? `?${qs}` : ''}`);
  },
  create: (payload) =>
    api('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getDetail: (id) => api(`/products/${encodeURIComponent(id)}`),
  update: (id, payload) =>
    api(`/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    api(`/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  getBatches: (id, availableOnly = true) =>
    api(`/products/${encodeURIComponent(id)}/batches?availableOnly=${availableOnly}`),
};

export const stockApi = {
  recordIn: (payload) =>
    api('/stock-transactions/in', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getTodayIn: () => api('/stock-transactions/in/today'),
  recordOut: (payload) =>
    api('/stock-transactions/out', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getTodayOut: () => api('/stock-transactions/out/today'),
};

export const expiryApi = {
  getBatches: ({ status = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'Semua') params.set('status', status);
    if (search) params.set('search', search);
    const qs = params.toString();
    return api(`/expiry/batches${qs ? `?${qs}` : ''}`);
  },
  pullBatch: (batchId) =>
    api(`/expiry/batches/${batchId}/pull`, {
      method: 'POST',
    }),
};

export const historyApi = {
  getPeriods: () => api('/stock-history/periods'),
  list: ({ period = '7-hari', type = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (period) params.set('period', period);
    if (type && type !== 'Semua Jenis') params.set('type', type);
    if (search) params.set('search', search);
    return api(`/stock-history?${params.toString()}`);
  },
};

export const reportsApi = {
  getSummary: (period = 'minggu-ini') =>
    api(`/reports/summary?period=${encodeURIComponent(period)}`),
};

export const notificationsApi = {
  list: () => api('/notifications'),
  markAllRead: () =>
    api('/notifications/read-all', {
      method: 'PATCH',
    }),
};

export const settingsApi = {
  get: () => api('/settings'),
  update: (payload) =>
    api('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updatePassword: (payload) =>
    api('/settings/password', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
