// src/services/api.js
const BASE_URL = "http://localhost:5000/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Terjadi kesalahan pada server");
  }
  return data;
}

export const api = {
  // 1. Autentikasi
  login: (username, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  changePassword: (payload) =>
    request("/auth/password", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  logout: () => request("/auth/logout", { method: "POST" }),

  // 2. Dashboard & Laporan
  getDashboard: () => request("/dashboard"),
  getReportSummary: (query = "") => request(`/reports/summary${query}`),

  // 3. Data Barang & Detail Barang
  getProducts: (query = "") => request(`/products${query}`),
  getProductById: (id) => request(`/products/${id}`),
  createProduct: (payload) =>
    request("/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id) =>
    request(`/products/${id}`, { method: "DELETE" }),

  // 4. Barang Masuk, Keluar (FEFO), & Kedaluwarsa
  stockIn: (payload) =>
    request("/stock-movements/in", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  stockOut: (payload) =>
    request("/stock-movements/out", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getStockMovements: (query = "") => request(`/stock-movements${query}`),
  getExpiryBatches: (query = "") => request(`/expiry-batches${query}`),
  pullExpiredBatch: (batchId) =>
    request(`/expiry-batches/${batchId}/pull`, { method: "POST" }),

  // 5. Pengaturan Toko
  getSettings: () => request("/settings"),
  updateSettings: (payload) =>
    request("/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  uploadLogo: async (file) => {
    const formData = new FormData();
    formData.append("logo", file);
    const res = await fetch(`${BASE_URL}/settings/logo`, {
      method: "POST",
      body: formData,
    });
    return res.json();
  },
};