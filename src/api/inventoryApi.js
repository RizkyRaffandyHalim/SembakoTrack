import { api } from './client';

export const dashboardApi = {
  getSummary: () => api('/main-menu/dashboard/summary'),
};

export const productsApi = {
  search: (q, limit = 6) =>
    api(`/main-menu/data-barang/search?q=${encodeURIComponent(q)}&limit=${limit}`),
  list: ({ category = '', status = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (category && category !== 'Semua') params.set('category', category);
    if (status && status !== 'Semua Status') params.set('status', status);
    if (search) params.set('search', search);
    const qs = params.toString();
    return api(`/main-menu/data-barang${qs ? `?${qs}` : ''}`);
  },
  create: (payload) =>
    api('/main-menu/data-barang', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getDetail: (id) => api(`/main-menu/data-barang/${encodeURIComponent(id)}`),
  update: (id, payload) =>
    api(`/main-menu/data-barang/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    api(`/main-menu/data-barang/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  getBatches: (id, availableOnly = true) =>
    api(`/main-menu/data-barang/${encodeURIComponent(id)}/batches?availableOnly=${availableOnly}`),
};

export const stockApi = {
  recordIn: (payload) =>
    api('/main-menu/barang-masuk', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getTodayIn: () => api('/main-menu/barang-masuk/today'),
  recordOut: (payload) =>
    api('/main-menu/barang-keluar', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getTodayOut: () => api('/main-menu/barang-keluar/today'),
};

export const expiryApi = {
  getBatches: ({ status = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'Semua') params.set('status', status);
    if (search) params.set('search', search);
    const qs = params.toString();
    return api(`/pemantauan/kadaluwarsa/batches${qs ? `?${qs}` : ''}`);
  },
  pullBatch: (batchId) =>
    api(`/pemantauan/kadaluwarsa/batches/${batchId}/pull`, {
      method: 'POST',
    }),
};

export const historyApi = {
  getPeriods: () => api('/pemantauan/riwayat-stok/periods'),
  list: ({ period = '7-hari', type = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (period) params.set('period', period);
    if (type && type !== 'Semua Jenis') params.set('type', type);
    if (search) params.set('search', search);
    return api(`/pemantauan/riwayat-stok?${params.toString()}`);
  },
};

export const reportsApi = {
  getSummary: (period = 'minggu-ini') =>
    api(`/lainnya/laporan/summary?period=${encodeURIComponent(period)}`),
};

export const notificationsApi = {
  list: () => api('/notifications'),
  markAllRead: () =>
    api('/notifications/read-all', {
      method: 'PATCH',
    }),
};

export const settingsApi = {
  get: () => api('/lainnya/pengaturan'),
  update: (payload) =>
    api('/lainnya/pengaturan', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updatePassword: (payload) =>
    api('/lainnya/pengaturan/password', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
