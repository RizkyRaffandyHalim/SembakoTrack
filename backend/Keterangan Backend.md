# Panduan Integrasi Backend API — SembakoTrack

Dokumentasi ini ditujukan untuk **Tim Frontend** sebagai panduan menyalakan server backend secara lokal serta menghubungkan halaman React (`src/pages/...`) ke REST API **SembakoTrack** sebagai pengganti data statis di `src/data/dummyInventory.js`.

---

## 1. Cara Menjalankan Server Backend (Lokal)

Pastikan **Node.js** (versi 18+) sudah terpasang di laptop.

1. Buka terminal dan masuk ke folder `backend`:
   ```bash
   cd backend
   ```
2. Install library yang dibutuhkan (cukup 1x di awal):
   ```bash
   npm install
   ```
3. Buat file baru bernama `.env` di dalam folder `backend`, lalu isi dengan teks berikut:
   ```env
   PORT=5000
   DATABASE_URL=file:sembakotrack.db
   ```
4. Nyalakan server backend:
   ```bash
   npm start
   ```
5. Server aktif jika terminal menampilkan pesan:
   ```text
   ✅ Database SQLite siap digunakan!
   🚀 Server berjalan di http://localhost:5000
   ```
   *(Database `sembakotrack.db` beserta tabel dan akun default otomatis dibuat di laptop masing-masing saat pertama kali dijalankan).*

---

## 2. Informasi Dasar Koneksi & Akun Default

* **Base URL Lokal:** `http://localhost:5000/api`
* **Base URL Gambar Logo:** `http://localhost:5000` + `logoUrl` (contoh: `http://localhost:5000/uploads/store-logo-123.png`)
* **Format Data:** `application/json` (khusus upload logo menggunakan `multipart/form-data`)
* **Akun Login Bawaan (Halaman `/login`):**
  * **Username:** `admin`
  * **Password:** `admin123`

### Standar Format Respons dari Backend
* **Jika Berhasil (`200` / `201`):**
  ```json
  {
    "status": "success",
    "message": "Pesan keterangan",
    "data": { ... }
  }
  ```
* **Jika Gagal / Validasi Ditolak (`400` / `401` / `404` / `500`):**
  ```json
  {
    "status": "error",
    "message": "Pesan alasan error untuk ditampilkan ke user"
  }
  ```

---

## 3. Daftar Endpoint per Halaman Frontend

### A. Halaman Login & Pengaturan Akun (`/login` & `/pengaturan`)
| Method | Endpoint | Request Body (JSON) | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | `{ "username": "...", "password": "..." }` | Mengembalikan `{ token, user: { id, username, fullName, roleLabel, initials } }` |
| `PUT` | `/api/auth/password` | `{ "username": "admin", "oldPassword": "...", "newPassword": "..." }` | Mengubah kata sandi akun |
| `POST` | `/api/auth/logout` | - | Mengakhiri sesi login |

---

### B. Halaman Dashboard (`/dashboard`)
| Method | Endpoint | Keterangan & Struktur Data `data` |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Mengembalikan objek berisi:<br>• `summary`: `{ totalProducts, totalStockIn, totalStockOut, needAttentionCount }`<br>• `expiryBreakdown`: `{ Aman, Mendekati, Kedaluwarsa, "Tanpa Tanggal" }`<br>• `attentionItems`: Array maks. 5 batch mendekati/sudah kedaluwarsa<br>• `dailyFlow`: Array arus stok 7 hari terakhir `[{ date, stockIn, stockOut }]`<br>• `recentActivities`: Array 5 transaksi stok terbaru |

---

### C. Halaman Data Barang & Detail Barang (`/data-barang` & `/data-barang/:id`)
| Method | Endpoint | Request Body / Query | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Query opsional: `?search=beras&category=Sembako&status=Aman` | Mengambil daftar semua barang (`data: [...]`) |
| `GET` | `/api/products/:id` | - | Mengambil detail 1 barang lengkap dengan array `batches` dan `movements` |
| `POST` | `/api/products` | `{ "name": "...", "category": "...", "unit": "...", "currentStock": 0, "nearestExpiryDate": "YYYY-MM-DD" }` | Menambah barang baru (`name`, `category`, `unit` wajib) |
| `PUT` | `/api/products/:id` | `{ "name": "...", "category": "...", "unit": "...", "nearestExpiryDate": "...", "status": "..." }` | Mengubah informasi produk |
| `DELETE` | `/api/products/:id` | - | Menghapus produk beserta riwayat & batch-nya |

---

### D. Halaman Barang Masuk, Barang Keluar, & Riwayat Stok
| Method | Endpoint | Request Body / Query | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/stock-movements/in` | `{ "productId": 1, "quantity": 10, "entryDate": "2026-11-30", "expiryDate": "2027-03-01", "note": "..." }` | Mencatat barang masuk, membuat batch baru, & menambah total stok otomatis |
| `POST` | `/api/stock-movements/out` | `{ "productId": 1, "quantity": 5, "batchId": null, "reason": "Penjualan", "note": "..." }` | Mencatat barang keluar. Jika `batchId` dikosongkan, backend otomatis memotong stok memakai metode **FEFO** (*First Expired, First Out*) |
| `GET` | `/api/stock-movements` | Query opsional: `?type=Masuk` (atau `Keluar`), `?search=`, `?startDate=YYYY-MM-DD`, `?endDate=YYYY-MM-DD` | Mengambil seluruh riwayat mutasi stok |

---

### E. Halaman Pemantauan Kedaluwarsa (`/kadaluwarsa`)
| Method | Endpoint | Query / Parameter | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/expiry-batches` | Query opsional: `?status=Mendekati` (`Aman` / `Mendekati` / `Kedaluwarsa` / `Tanpa Tanggal`), `?search=` | Mengembalikan `{ summary: { Aman, Mendekati, Kedaluwarsa, "Tanpa Tanggal" }, data: [...] }` lengkap dengan `daysRemaining` |
| `POST` | `/api/expiry-batches/:batchId/pull` | Param URL: `batchId` | Menarik batch kedaluwarsa dari stok aktif & mencatat riwayat keluar otomatis |

---

### F. Halaman Laporan & Pengaturan Toko (`/laporan` & `/pengaturan`)
| Method | Endpoint | Request Body / Query | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports/summary` | Query opsional: `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` | Mengembalikan `{ totalItemsSold, topProduct, topFiveProducts }` |
| `GET` | `/api/settings` | - | Mengambil profil toko & preferensi notifikasi |
| `PUT` | `/api/settings` | `{ "storeName", "ownerName", "address", "nearExpiryDays", "showDashboardWarning", "markNoExpiryItems", "pickNearestBatchFirst", "notifyInApp" }` | Memperbarui profil toko & batas hari peringatan kedaluwarsa |
| `POST` | `/api/settings/logo` | `FormData` dengan field key `logo` | Upload logo toko (format `.png` / `.jpg`, maksimal `1 MB`) |

---

## 4. Contoh Pemanggilan di React (`fetch`)

```javascript
// Contoh mengambil daftar barang di DataBarangPage.jsx
const fetchProducts = async () => {
  const response = await fetch("http://localhost:5000/api/products");
  const result = await response.json();
  if (result.status === "success") {
    setProducts(result.data);
  }
};

// Contoh mengirim transaksi barang keluar (FEFO) di BarangKeluarPage.jsx
const submitBarangKeluar = async (payload) => {
  const response = await fetch("http://localhost:5000/api/stock-movements/out", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload), // { productId, quantity, reason, note }
  });
  const result = await response.json();
  if (!response.ok) {
    alert(result.message); // Menampilkan pesan jika stok tidak cukup
  }
};
```