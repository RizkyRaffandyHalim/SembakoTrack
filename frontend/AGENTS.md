# AGENTS.md — Panduan AI untuk Pengembangan SembakoTrack

**AGENTS.md** ini adalah aturan yang wajib diikuti oleh AI ketika mengubah atau menambah kode pada proyek **SembakoTrack**. Fokus utama panduan ini adalah **membuat kode backend yang terintegrasi dengan frontend dan database**, menggantikan data simulasi yang saat ini masih berada di `src/data/dummyInventory.js`.

> **Sumber kebenaran:** `Dokumentasi Frontend.md` (khususnya bagian 6, 7, dan 8) adalah acuan resmi untuk kontrak REST API, aturan bisnis, dan skema model data. Setiap perubahan kontrak wajib diperbarui di dokumentasi tersebut pada commit yang sama.

---

## Daftar Isi

1. [Membuat kode backend yang terintegrasi dengan frontend dan database](#1-membuat-kode-backend-yang-terintegrasi-dengan-frontend-dan-database)
   - [1.1 Prinsip kerja](#11-prinsip-kerja)
   - [1.2 Stack dan struktur backend](#12-stack-dan-struktur-backend)
   - [1.3 Skema database](#13-skema-database)
   - [1.4 Kontrak endpoint wajib](#14-kontrak-endpoint-wajib)
   - [1.5 Aturan bisnis](#15-aturan-bisnis)
   - [1.6 Integrasi frontend](#16-integrasi-frontend)
   - [1.7 Keamanan dan kualitas](#17-keamanan-dan-kualitas)
   - [1.8 Urutan kerja dan definisi selesai](#18-urutan-kerja-dan-definisi-selesai)

---

## 1. Membuat kode backend yang terintegrasi dengan frontend dan database

### 1.1 Prinsip kerja

* **Baca kontrak lebih dulu** — sebelum menulis kode, baca `Dokumentasi Frontend.md` bagian 6 (API per halaman), 7 (aturan bisnis), dan 8 (skema data).
* **Jangan mengubah bentuk respons secara sepihak** — *field* yang dikembalikan API harus identik dengan struktur yang dikonsumsi komponen frontend saat ini, termasuk ejaan seperti `quickCounts`, `expiryBreakdown`, `dailyFlowChart`, `needsAttention`, `recentActivities`, `endingStock`, `isPriority`, dan `remainingText`.
* **Backend ditempatkan di `backend/`** — direktori ini sudah ada dan masih kosong; frontend tetap berada di root `SembakoTrack/`.
* **Perubahan kontrak bersifat eksplisit** — jika sebuah *field* harus diubah, ubah backend, frontend, dan `Dokumentasi Frontend.md` dalam satu kesatuan perubahan.
* **Data dummy diperlakukan sebagai spesifikasi, bukan sumber data produksi** — gunakan `src/data/dummyInventory.js` hanya sebagai acuan *shape* dan seeder database.
* **Semua teks antarmuka dan dokumentasi menggunakan Bahasa Indonesia**, mengikuti gaya `Dokumentasi Frontend.md` (status: `Aman`, `Mendekati`, `Kadaluwarsa`, `Tanpa Tanggal`; alasan: `Terjual`, `Kadaluwarsa`, `Rusak`).

### 1.2 Stack dan struktur backend

Gunakan stack berikut agar selaras dengan ekosistem npm/Vite yang sudah dipakai frontend dan dengan alamat `http://localhost:8000/api/v1` pada dokumentasi.

| Kategori | Pilihan | Keterangan |
| :--- | :--- | :--- |
| Runtime | Node.js 18+ | Sama dengan prasyarat frontend |
| Framework | Express | Routing REST API yang ringan |
| Database | MySQL 8 | Koneksi via `mysql2/promise`, gunakan *connection pool* |
| Konfigurasi | `dotenv` | Seluruh nilai sensitif dari `.env` |
| Keamanan | `helmet`, `cors`, `bcryptjs`, `jsonwebtoken` | Header aman, CORS, hash password, sesi |
| Validasi | `zod` | Validasi body, query, dan params sebelum masuk *service* |
| Development | `nodemon` | Script `dev` untuk *hot reload* |

Struktur yang wajib dibuat di dalam `backend/`:

```text
backend/
├── src/
│   ├── config/           # env, pool database, konstanta status
│   ├── middleware/       # auth, validasi, error handler
│   ├── migrations/       # DDL tabel & index
│   ├── models/           # query database per entitas
│   ├── routes/           # definisi path REST API
│   ├── seeders/          # data awal dari dummyInventory.js
│   ├── services/         # logika bisnis & transaksi database
│   └── app.js
├── server.js
├── .env.example
├── package.json
└── README.md
```

Isi `backend/.env.example` (tanpa nilai rahasia):

```env
PORT=8000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=sembakotrack
DB_USER=sembako_user
DB_PASSWORD=ganti_dengan_password
JWT_SECRET=ganti_dengan_secret_acak
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
NEAR_EXPIRY_DAYS=30
```

Script minimum pada `backend/package.json`: `dev` (`nodemon server.js`), `start` (`node server.js`), `migrate`, dan `seed`.

### 1.3 Skema database

Buat tabel berikut beserta relasi dan index. Gunakan migrasi, bukan DDL manual langsung di production.

| Tabel | Kolom utama | Relasi / catatan |
| :--- | :--- | :--- |
| `users` | `id`, `username` (UNIQUE), `password_hash`, `owner_name`, `role_label`, `initials` | Sumber kredensial `POST /auth/login` |
| `products` | `id` PK (`BRG-XXX`), `code` UNIQUE, `name`, `category`, `unit`, `stock`, `status`, `created_at`, `updated_at` | `stock` adalah total akumulasi seluruh *batch* aktif |
| `product_batches` | `id` PK, `product_id` FK, `label` (`Batch #1`), `entry_date`, `quantity`, `expiry_date` NULL, `status`, `created_at`, `updated_at` | Index pada `(product_id, expiry_date)` untuk FEFO |
| `stock_transactions` | `id` PK (`TRX-XXX`), `product_id` FK, `batch_id` FK, `type` (`Masuk`/`Keluar`), `quantity`, `ending_stock`, `reason`, `note`, `created_at` | Index pada `(created_at)` dan `(product_id)` untuk riwayat |
| `notifications` | `id`, `type`, `title`, `detail`, `time`, `unread`, `target_product_id` NULL | Menyokan `unreadCount` dan `PATCH /notifications/read-all` |
| `settings` | `id`, `store_name`, `owner_name`, `address`, `near_expiry_days`, `show_dashboard_warning`, `mark_no_expiry_items`, `pick_nearest_batch_first`, `notify_in_app`, `username` | Satu baris konfigurasi toko |

Aturan database:

* Gunakan `ON DELETE RESTRICT` untuk referensi transaksi; penghapusan produk bersifat *archive* (`is_archived`) agar riwayat tetap utuh.
* Simpan tanggal sebagai `DATE` dan waktu transaksi sebagai `TIMESTAMP`; format ke `id-ID` dilakukan di frontend atau lapisan respons.
* `quantity` dan `stock` bertipe integer dan tidak boleh negatif.
* Seeder mengisi `products`, `product_batches`, dan `stock_transactions` dari `dummyInventory.js` dengan `endingStock` yang konsisten.

### 1.4 Kontrak endpoint wajib

Seluruh endpoint berawalan `/api/v1`. Implementasikan semua grup berikut sesuai `Dokumentasi Frontend.md` bagian 6.

| Grup | Method & path | Konsumen frontend |
| :--- | :--- | :--- |
| Autentikasi | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | `LoginPage`, `Topbar` |
| Pencarian & notifikasi | `GET /products/search?q=&limit=6`, `GET /notifications`, `PATCH /notifications/read-all` | `Topbar` (Ctrl/Cmd+K) |
| Dashboard | `GET /dashboard/summary` | `DashboardPage` |
| Master barang | `GET /products?category=&status=&search=`, `POST /products` | `DataBarangPage` |
| Detail barang | `GET /products/:id`, `PUT /products/:id`, `DELETE /products/:id` | `DetailBarangPage` |
| Barang masuk | `POST /stock-transactions/in`, `GET /stock-transactions/in/today` | `BarangMasukPage` |
| Barang keluar | `GET /products/:id/batches?availableOnly=true`, `POST /stock-transactions/out`, `GET /stock-transactions/out/today` | `BarangKeluarPage` |
| Kadaluwarsa | `GET /expiry/batches?status=&search=`, `POST /expiry/batches/:batchId/pull` | `KadaluwarsaPage` |
| Riwayat stok | `GET /stock-history/periods`, `GET /stock-history?period=&type=&search=` | `RiwayatStokPage` |
| Laporan | `GET /reports/summary?period=` | `LaporanPage` |
| Pengaturan | `GET /settings`, `PUT /settings`, `PUT /settings/password` | `PengaturanPage` |

Setiap endpoint wajib memiliki validasi input, penanganan error terpusat, dan *response shape* yang sama dengan objek dummy yang digantikan.

### 1.5 Aturan bisnis

Terapkan logika berikut di lapisan `services/`, bukan di komponen frontend.

1. **Status *batch*** — `expiryDate === null` → `Tanpa Tanggal`; `expiryDate < today` → `Kadaluwarsa` (`Lewat {selisihHari} hari`); `0 <= selisih <= nearExpiryDays` → `Mendekati`; `selisih > nearExpiryDays` → `Aman` (`{selisihHari} hari lagi`). Nilai bawaan `nearExpiryDays` adalah `30` dan dapat diubah lewat `PUT /settings`.
2. **Status produk** — turunan dari *batch* aktif (`quantity > 0`) dengan urgensi tertinggi: `Kadaluwarsa` > `Mendekati` > `Aman` > `Tanpa Tanggal`. Hitung ulang setelah setiap mutasi stok.
3. **FEFO** — `GET /products/:id/batches?availableOnly=true` mengembalikan *batch* dengan `quantity > 0`, diurutkan `expiry_date IS NULL, expiry_date ASC`; *batch* pertama diberi `isPriority: true`, `Tanpa Tanggal` selalu di urutan terakhir. Terapkan hanya jika `settings.pickNearestBatchFirst === true`.
4. **Mutasi stok atomik** — bungkus `SELECT ... FOR UPDATE`, tulis `product_batches`/`product.stock`, dan insert `stock_transactions` + `ending_stock` dalam satu transaksi MySQL. *Rollback* saat validasi gagal.
5. **Validasi kuantitas** — `quantity` harus integer positif dan tidak boleh melebihi sisa *batch* maupun total stok produk; kembalikan `409` jika stok tidak mencukupi.
6. **Penarikan kadaluwarsa** — `POST /expiry/batches/:batchId/pull` membuat transaksi keluar dengan alasan `Kadaluwarsa` dan mengosongkan `quantity` *batch* tersebut.
7. **Agregat** — `dashboard/summary`, `reports/summary`, dan `expiry/batches` dihitung dari tabel transaksi, bukan dari kolom yang disimpan mentah tanpa sinkronisasi.

### 1.6 Integrasi frontend

Lakukan integrasi sebagai lapisan terpisah agar komponen tidak memanggil API secara tersebar.

1. Buat `.env` di root frontend:

   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```

2. Tambahkan proxy pada `vite.config.js` untuk mode pengembangan:

   ```js
   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'

   export default defineConfig({
     plugins: [react()],
     server: {
       proxy: {
         '/api': 'http://localhost:8000'
       }
     }
   })
   ```

3. Buat satu *api client* (mis. `src/api/client.js`) yang membaca `VITE_API_BASE_URL`, mengirim `credentials: 'include'`, menambahkan `Authorization: Bearer <token>` bila sesi berbasis JWT, serta melempar error dengan `message` yang siap ditampilkan.

   ```js
   const BASE_URL = import.meta.env.VITE_API_BASE_URL

   export async function api(path, options = {}) {
     const response = await fetch(`${BASE_URL}${path}`, {
       ...options,
       credentials: 'include',
       headers: {
         'Content-Type': 'application/json',
         ...options.headers
       }
     })

     if (!response.ok) {
       const body = await response.json()
       throw new Error(body.message ?? 'Permintaan gagal')
     }

     return response.json()
   }
   ```

4. Ganti konsumsi data dummy per halaman sesuai pemetaan berikut:

   | Ekspor dummy | Endpoint pengganti |
   | :--- | :--- |
   | `storeProfile`, `defaultStoreSettings` | `GET /auth/me`, `GET /settings` |
   | `dashboardSummary`, `dailyFlowChart`, `expiryBreakdown` | `GET /dashboard/summary` |
   | `dataBarangItems`, `dummyProducts` | `GET /products`, `POST /products` |
   | `dataBarangDetails`, `dummyStockHistory` | `GET /products/:id`, `PUT /products/:id` |
   | `barangMasukTodayList` | `POST /stock-transactions/in`, `GET /stock-transactions/in/today` |
   | `barangKeluarBatchesByProduct` | `GET /products/:id/batches`, `POST /stock-transactions/out` |
   | `kadaluwarsaBatchRows` | `GET /expiry/batches`, `POST /expiry/batches/:id/pull` |
   | `riwayatTransaksiGroups` | `GET /stock-history/periods`, `GET /stock-history` |
   | `laporanPeriodData` | `GET /reports/summary` |

5. Ubah `LoginPage.jsx` dari validasi lokal menjadi `POST /auth/login`, simpan sesi, dan tambahkan *protected route* atau pengalihan ke `/login` saat `GET /auth/me` gagal. Hapus kredensial hardcoded setelah autentikasi nyata aktif.
6. Setiap halaman wajib menampilkan kondisi **memuat**, **gagal** (dengan tombol coba lagi), dan **kosong**. Mutasi sukses harus memuat ulang data terkait, bukan hanya memperbarui state lokal.
7. Pertahankan perilaku *Global Search* `Ctrl/Cmd+K` dan notifikasi `Topbar`, tetapi sumbernya menjadi `GET /products/search` dan `GET /notifications`.

### 1.7 Keamanan dan kualitas

* Hash password dengan `bcryptjs` (minimal 10 *salt rounds*); jangan pernah menyimpan atau mengembalikan password apa pun.
* Gunakan *HttpOnly + SameSite cookie* untuk sesi sebagai pilihan utama; JWT Bearer hanya sebagai alternatif dengan `JWT_SECRET` dari `.env`.
* Batasi `CORS_ORIGIN` hanya ke alamat frontend (`http://localhost:5173` saat development), bukan `*`.
* Validasi seluruh input dengan `zod` di *middleware* sebelum *controller*; gunakan status `400`/`422` untuk input invalid, `401` untuk sesi tidak valid, `403` untuk akses ditolak, `404` untuk data tidak ada, `409` untuk konflik stok, dan `500` untuk kegagalan server.
* Gunakan satu *error handler* terpusat dengan bentuk `{ "message": "..." }`; jangan mengirim *stack trace* database ke klien.
* Masukkan `.env`, `backend/.env`, `node_modules/`, dan `dist/` ke `.gitignore`. Secret tidak boleh muncul di kode, contoh, atau log.
* Pisahkan *controller* (HTTP), *service* (aturan bisnis), dan *model* (query SQL); hindari query SQL yang disusun dari input pengguna tanpa *prepared statement*.

### 1.8 Urutan kerja dan definisi selesai

Kerjakan dalam urutan ini:

1. Inisialisasi `backend/package.json` dan `.env.example` dari `backend/.env.example`.
2. Tulis migrasi + seeder, lalu jalankan `npm run migrate` dan `npm run seed`.
3. Implementasi *config*, *middleware*, *models*, *services*, *routes*, dan `app.js`/`server.js`.
4. Uji setiap endpoint (login → dashboard → products → mutasi stok → expiry → riwayat → laporan → pengaturan).
5. Tambahkan API client, autentikasi, dan penggantian data dummy di frontend.
6. Jalankan verifikasi:

   ```bash
   cd backend && npm install && npm run dev
   cd .. && npm install && npm run dev
   npm run build
   npm run lint
   ```

Definisi selesai: seluruh endpoint pada tabel §1.4 merespons sesuai kontrak, tidak ada halaman yang masih membaca `dummyInventory.js` sebagai sumber data utama, login menggunakan API, mutasi stok tersimpan atomik di MySQL, status/FEFO sesuai §1.5, `npm run build` dan `npm run lint` lulus, serta `Dokumentasi Frontend.md` tetap sinkron dengan implementasi.
