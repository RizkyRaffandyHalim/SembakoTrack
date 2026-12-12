# SembakoTrack — Sistem Informasi Manajemen Stok & Pemantauan Kadaluwarsa Toko Sembako

**SembakoTrack** adalah aplikasi web *frontend* berbasis **React** yang dirancang untuk membantu pemilik dan pengelola toko kelontong/sembako (*Studi Kasus: Toko Sembako Bapak Affan*) dalam mencatat keluar-masuk barang, melacak stok berbasis *batch* (FEFO — *First Expired, First Out*), memantau tanggal kadaluwarsa secara otomatis, serta melihat laporan ringkas performa penjualan dan perputaran barang.

> **Catatan Konteks Proyek:** Prototipe akademik ini dikembangkan oleh **Kelompok 2 Manajemen Proyek — Universitas Negeri Jakarta (UNJ)**.

---

## Daftar Isi

1. [Fitur Utama Aplikasi](#1-fitur-utama-aplikasi)
2. [Tech Stack & Dependensi](#2-tech-stack--dependensi)
3. [Struktur Proyek](#3-struktur-proyek)
4. [Cara Menjalankan Program](#4-cara-menjalankan-program)
5. [Daftar Rute & Halaman Frontend](#5-daftar-rute--halaman-frontend)
6. [Spesifikasi Kebutuhan Backend (API Contract) per Halaman](#6-spesifikasi-kebutuhan-backend-api-contract-per-halaman)
   - [6.1 Autentikasi & Sesi (`LoginPage`)](#61-autentikasi--sesi-loginpage)
   - [6.2 Global Search & Notifikasi (`Topbar`)](#62-global-search--notifikasi-topbar)
   - [6.3 Ringkasan Toko (`DashboardPage`)](#63-ringkasan-toko-dashboardpage)
   - [6.4 Master Data Barang (`DataBarangPage`)](#64-master-data-barang-databarangpage)
   - [6.5 Detail Barang & Batch (`DetailBarangPage`)](#65-detail-barang--batch-detailbarangpage)
   - [6.6 Pencatatan Barang Masuk (`BarangMasukPage`)](#66-pencatatan-barang-masuk-barangmasukpage)
   - [6.7 Pencatatan Barang Keluar (`BarangKeluarPage`)](#67-pencatatan-barang-keluar-barangkeluarpage)
   - [6.8 Pemantauan Kadaluwarsa (`KadaluwarsaPage`)](#68-pemantauan-kadaluwarsa-kadaluwarsapage)
   - [6.9 Riwayat Mutasi Stok (`RiwayatStokPage`)](#69-riwayat-mutasi-stok-riwayatstokpage)
   - [6.10 Laporan & Analisis (`LaporanPage`)](#610-laporan--analisis-laporanpage)
   - [6.11 Pengaturan Toko & Akun (`PengaturanPage`)](#611-pengaturan-toko--akun-pengaturanpage)
7. [Aturan Bisnis & Logika Perhitungan Backend](#7-aturan-bisnis--logika-perhitungan-backend)
8. [Skema Model Data Utama](#8-skema-model-data-utama)

---

## 1. Fitur Utama Aplikasi

* **Pencatatan Mutasi Stok Real-Time:** Mencatat transaksi **Barang Masuk** (dengan tanggal kadaluwarsa per *batch* atau opsi *Tanpa Tanggal*) dan **Barang Keluar** (terjual, kadaluwarsa/ditarik dari rak, atau rusak) dengan pembaruan stok otomatis.
* **Pelacakan Berbasis Batch & Rekomendasi FEFO:** Memisahkan stok barang berdasarkan tanggal masuk dan tanggal kadaluwarsa (*Batch #1*, *Batch #2*, dst.), serta memprioritaskan *batch* yang paling mendekati kadaluwarsa saat barang keluar.
* **Sistem Peringatan Kadaluwarsa Bertingkat:** Mengklasifikasikan kondisi setiap *batch* menjadi 4 status:
  * **Aman**
  * **Mendekati** (berdasarkan ambang hari peringatan, bawaan: `30 hari`)
  * **Kadaluwarsa**
  * **Tanpa Tanggal**
* **Global Search Bar (`Ctrl + K` / `Cmd + K`):** Pencarian cepat nama, kategori, maupun kode barang langsung dari *Topbar* di seluruh halaman, lengkap dengan *popover* pratinjau hasil dan pintasan menuju detail barang.
* **Pusat Notifikasi Interaktif:** Menampilkan peringatan barang yang sudah kadaluwarsa, mendekati kadaluwarsa, serta log transaksi terbaru beserta status baca (*unread/read*).
* **Tanggal Dinamis Sesuai Kalender:** *Topbar* dan *hero section* Dashboard otomatis menyesuaikan hari dan tanggal berdasarkan kalender sistem lokal (`id-ID`).
* **Ringkasan & Laporan Toko:** Grafik arus barang masuk vs keluar 7 hari terakhir, diagram donat proporsi status kadaluwarsa, peringkat 5 barang terlaris, serta proporsi pembagian kas (modal vs kebutuhan keluarga).

---

## 2. Tech Stack & Dependensi

| Kategori | Teknologi / Library | Keterangan |
| :--- | :--- | :--- |
| **Core Framework** | React (Vite / CRA) | Komponen fungsional berbasis React Hooks (`useState`, `useEffect`, `useMemo`, `useRef`) |
| **Routing** | `react-router-dom` | Navigasi SPA antar halaman dan parameter dinamis (`/data-barang/:id`) |
| **Ikon Antarmuka** | `lucide-react` | Ikon UI konsisten di Sidebar, Topbar, Card, Form, dan Tabel |
| **Styling** | Vanilla CSS + CSS Custom Properties | Modular per komponen/halaman dengan token desain terpusat (`--color-*`, `--fs-*`, `--fw-*`) |
| **Data Sementara (Prototipe)** | `src/data/dummyInventory.js` | Data simulasi lokal sebelum integrasi REST API / Backend |

---

## 3. Struktur Proyek

```text
sembakotrack/
├── public/                         # Aset statis publik (favicon, manifest, dll.)
├── src/
│   ├── components/                 # Komponen UI reusable lintas halaman
│   │   ├── Button/
│   │   │   ├── Button.jsx
│   │   │   └── Button.css
│   │   ├── Input/
│   │   │   ├── Input.jsx
│   │   │   └── Input.css
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.jsx
│   │   │   └── Sidebar.css
│   │   ├── StatusBadge/
│   │   │   ├── StatusBadge.jsx
│   │   │   └── StatusBadge.css
│   │   └── Topbar/
│   │       ├── Topbar.jsx          # Header halaman, Global Search (Ctrl+K), Kalender & Notifikasi
│   │       └── Topbar.css
│   ├── data/
│   │   └── dummyInventory.js       # Sumber data dummy & struktur kontrak state awal frontend
│   ├── layouts/                    # Layout utama aplikasi (Sidebar + Area Konten)
│   │   └── MainLayout.jsx
│   ├── pages/                      # Halaman utama sesuai rute aplikasi
│   │   ├── Login/
│   │   │   ├── LoginPage.jsx
│   │   │   └── LoginPage.css
│   │   ├── Dashboard/
│   │   │   ├── DashboardPage.jsx
│   │   │   └── DashboardPage.css
│   │   ├── DataBarang/
│   │   │   ├── DataBarangPage.jsx
│   │   │   └── DataBarangPage.css
│   │   ├── DetailBarang/
│   │   │   ├── DetailBarangPage.jsx
│   │   │   └── DetailBarangPage.css
│   │   ├── BarangMasuk/
│   │   │   ├── BarangMasukPage.jsx
│   │   │   └── BarangMasukPage.css
│   │   ├── BarangKeluar/
│   │   │   ├── BarangKeluarPage.jsx
│   │   │   └── BarangKeluarPage.css
│   │   ├── Kadaluwarsa/
│   │   │   ├── KadaluwarsaPage.jsx
│   │   │   └── KadaluwarsaPage.css
│   │   ├── RiwayatStok/
│   │   │   ├── RiwayatStokPage.jsx
│   │   │   └── RiwayatStokPage.css
│   │   ├── Laporan/
│   │   │   ├── LaporanPage.jsx
│   │   │   └── LaporanPage.css
│   │   └── Pengaturan/
│   │       ├── PengaturanPage.jsx
│   │       └── PengaturanPage.css
│   ├── styles/                     # Global styles & design tokens (variabel warna & tipografi)
│   │   └── variables.css
│   ├── App.jsx                     # Konfigurasi routing utama aplikasi
│   └── main.jsx                    # Entry point React DOM
├── index.html
├── package.json
└── README.md
```

---

## 4. Cara Menjalankan Program

### Prasyarat Sistem
* **Node.js** versi `18.x` atau lebih baru
* **npm** (versi `9.x+`), **yarn**, atau **pnpm**

### Langkah Instalasi & Menjalankan Mode Pengembangan

1. **Clone repositori proyek:**
   ```bash
   git clone https://github.com/RizkyRaffandyHalim/SembakoTrack.git
   cd SembakoTrack
   cd Frontend
   ```

2. **Instal seluruh dependensi:**
   ```bash
   npm install
   ```
   *(Pastikan paket `react-router-dom` dan `lucide-react` sudah terpasang di `package.json`.)*

3. **Konfigurasi Environment Variables (Opsional saat integrasi Backend):**
   Buat file `.env` di *root* direktori proyek:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```

4. **Jalankan server pengembangan (Development Server):**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses melalui peramban di alamat default Vite: **`http://localhost:5173`**

5. **Build untuk Produksi (Production Build):**
   ```bash
   npm run build
   ```
   Untuk meninjau hasil *build* produksi secara lokal:
   ```bash
   npm run preview
   ```

### Kredensial Login Prototipe
Pada mode *frontend* saat ini, halaman `/login` sudah terisi nilai *default*:
* **Nama Pengguna:** `affan.sembako`
* **Kata Sandi:** `••••••••••••` *(cukup klik tombol **Masuk** untuk diarahkan ke `/dashboard`)*

----

## 5. Daftar Rute & Halaman Frontend

| Rute URL | Komponen Halaman | Deskripsi Singkat |
| :--- | :--- | :--- |
| `/login` | `LoginPage` | Halaman autentikasi pemilik/pengelola toko |
| `/dashboard` | `DashboardPage` | Ringkasan harian stok, status kadaluwarsa, grafik 7 hari, barang perlu diperiksa, & aktivitas terbaru |
| `/data-barang` | `DataBarangPage` | Daftar seluruh master barang, filter kategori & status, pencarian, serta tambah barang baru |
| `/data-barang/:id` | `DetailBarangPage` | Informasi lengkap per barang, rincian *batch* & tanggal kadaluwarsa, serta riwayat mutasi barang tersebut |
| `/barang-masuk` | `BarangMasukPage` | Form pencatatan stok masuk (pembuatan *batch* baru) & daftar barang masuk hari ini |
| `/barang-keluar` | `BarangKeluarPage` | Form pencatatan stok keluar dengan pemilihan *batch* prioritas (FEFO) & daftar barang keluar hari ini |
| `/kadaluwarsa` | `KadaluwarsaPage` | Pemantauan seluruh *batch* berdasarkan status kedaluwarsa (`Aman`, `Mendekati`, `Kadaluwarsa`, `Tanpa Tanggal`) & aksi penarikan barang |
| `/riwayat-stok` | `RiwayatStokPage` | Log historis seluruh mutasi masuk dan keluar yang dikelompokkan per tanggal & periode |
| `/laporan` | `LaporanPage` | Laporan penjualan, 5 produk paling banyak keluar, estimasi margin, & alokasi modal vs keluarga |
| `/pengaturan` | `PengaturanPage` | Pengaturan profil toko, ambang hari peringatan kadaluwarsa, aturan FEFO, dan akun pengguna |

---

## 6. Spesifikasi Kebutuhan Backend (API Contract) per Halaman

Bagian ini menjadi acuan bagi tim *backend* untuk menyediakan REST API yang menggantikan data statis pada `src/data/dummyInventory.js`.

### 6.1 Autentikasi & Sesi (`LoginPage`)
* **Kebutuhan Fungsi Backend:**
  * Verifikasi kredensial `username` dan `password`.
  * Menghasilkan token sesi (JWT / HttpOnly Cookie) beserta masa berlaku sesuai opsi `rememberMe`.
  * Mengembalikan profil toko & pengguna yang sedang masuk (`storeProfile`).
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/auth/login-highlights` — Endpoint publik untuk highlight halaman masuk -> Response: `{ totalStock, weeklyStockChange, urgentItem: { name, status, remaining } | null }`. Hanya mengembalikan total stok, perubahan bersih 7 hari terakhir, dan satu batch yang mendekati atau melewati tanggal kedaluwarsa.
  * `POST /api/v1/auth/login` — Body: `{ username, password, rememberMe }` -> Response: `{ token, user: { ownerName, roleLabel, initials }, store: { appName, storeName } }`
  * `POST /api/v1/auth/logout` — Mengakhiri sesi pengguna.
  * `GET /api/v1/auth/me` — Mengambil data sesi aktif dan profil toko.

---

### 6.2 Global Search & Notifikasi (`Topbar`)
* **Kebutuhan Fungsi Backend:**
  * **Pencarian Cepat (*Autocomplete*):** Mencari barang berdasarkan kecocokan parsial pada `name`, `code`, atau `category` (maksimal 6–10 hasil teratas untuk *popover*).
  * **Manajemen Notifikasi:** Mengambil daftar peringatan kadaluwarsa dan log aktivitas penting, menghitung jumlah `unreadCount`, serta menandai notifikasi telah dibaca.
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/products/search?q={keyword}&limit=6` -> Response: `Array<{ id, code, name, category, stock, unit, status }>`
  * `GET /api/v1/notifications` -> Response: `{ unreadCount, items: Array<{ id, type, title, detail, time, unread, targetProductId }> }`
  * `PATCH /api/v1/notifications/read-all` -> Menandai seluruh notifikasi sebagai `unread: false`.

---

### 6.3 Ringkasan Toko (`DashboardPage`)
* **Kebutuhan Fungsi Backend:**
  * Menghitung jumlah total jenis barang, total unit masuk, total unit keluar, dan jumlah *batch* yang perlu diperiksa hari ini.
  * Menghitung ringkasan status kadaluwarsa (`aman`, `mendekati`, `kadaluwarsa`) beserta persentase stok aman untuk diagram donat.
  * Mengagregasi total unit masuk vs keluar selama 7 hari terakhir (`Sen`–`Min`).
  * Mengambil daftar prioritas **Perlu Diperiksa** yang diurutkan berdasarkan sisa hari kadaluwarsa paling dekat/sudah lewat.
  * Mengambil 5–10 **Aktivitas Terbaru** hari ini.
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/dashboard/summary` -> Response: `{ quickCounts, mainStats, expiryBreakdown, dailyFlowChart, needsAttention, recentActivities }`

---

### 6.4 Master Data Barang (`DataBarangPage`)
* **Kebutuhan Fungsi Backend:**
  * Menampilkan daftar barang dengan dukungan filter berdasarkan `category`, `status`, dan kata kunci pencarian (`search` — termasuk menerima query parameter URL `?search=...` dari *Topbar*).
  * Mengembalikan jumlah item per kategori (`dataBarangChips`) untuk *filter chips*.
  * Menambahkan jenis barang baru ke katalog toko.
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/products?category={cat}&status={status}&search={keyword}` -> Response: `{ categoriesCount, items: Array<Product> }`
  * `POST /api/v1/products` — Body: `{ name, code, category, unit, initialStock?, expiryDate? }` -> Membuat produk baru (dan *batch* awal jika `initialStock > 0`).

---

### 6.5 Detail Barang & Batch (`DetailBarangPage`)
* **Kebutuhan Fungsi Backend:**
  * Mengambil informasi master satu produk berdasarkan `id` (mis. `BRG-033`, `BRG-047`, dll.).
  * Menampilkan seluruh daftar *batch* aktif milik barang tersebut (tanggal masuk, jumlah sisa per *batch*, tanggal kadaluwarsa, status masing-masing *batch*).
  * Menampilkan catatan peringatan otomatis jika terdapat *batch* yang mendekati atau sudah kadaluwarsa.
  * Menampilkan riwayat transaksi masuk dan keluar khusus untuk barang tersebut.
  * Mendukung pembaruan informasi barang atau penghapusan/penyesuaian stok *batch*.
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/products/:id` -> Response: `{ product, lastInDate, warningNote, batches: Array<Batch>, history: Array<StockHistory> }`
  * `PUT /api/v1/products/:id` — Memperbarui informasi dasar barang (nama, kategori, satuan).
  * `DELETE /api/v1/products/:id` — Menghapus atau mengarsipkan barang.

---

### 6.6 Pencatatan Barang Masuk (`BarangMasukPage`)
* **Kebutuhan Fungsi Backend:**
  * Menyimpan transaksi barang masuk baru untuk barang yang sudah ada (atau sekaligus membuat barang baru).
  * Membuat entitas **Batch** baru dengan kuantitas masuk, tanggal masuk, dan tanggal kadaluwarsa (atau menandainya sebagai `Tanpa Tanggal` jika tidak memiliki tanggal kadaluwarsa).
  * Menambahkan total stok barang di tabel master (`product.stock += quantity`) secara atomik (*database transaction*).
  * Mencatat log ke tabel riwayat mutasi stok (`type: 'Masuk'`) dan mengembalikan daftar barang masuk hari ini.
* **Endpoint yang Dibutuhkan:**
  * `POST /api/v1/stock-transactions/in` — Body: `{ productId, quantity, expiryDate | null, hasNoExpiry: boolean, note? }`
  * `GET /api/v1/stock-transactions/in/today` -> Response: `Array<{ id, name, subtitle, time }>`

---

### 6.7 Pencatatan Barang Keluar (`BarangKeluarPage`)
* **Kebutuhan Fungsi Backend:**
  * Mengambil daftar *batch* aktif yang masih memiliki stok (`quantity > 0`) untuk barang yang dipilih, diurutkan secara **FEFO** (*tanggal kadaluwarsa terdekat berada paling atas dan ditandai sebagai prioritas*).
  * Memvalidasi bahwa jumlah keluar tidak melebihi stok *batch* maupun total stok barang.
  * Mengurangi stok pada *batch* yang dipilih (`batch.quantity -= quantity`) dan total stok master produk (`product.stock -= quantity`).
  * Menyimpan alasan barang keluar (mis. `Terjual`, `Kadaluwarsa`, `Rusak`) ke riwayat mutasi stok (`type: 'Keluar'`).
  * Mengembalikan daftar transaksi barang keluar hari ini.
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/products/:id/batches?availableOnly=true` -> Response: `{ priorityLabel, batches: Array<Batch> }`
  * `POST /api/v1/stock-transactions/out` — Body: `{ productId, batchId, quantity, reason: 'Terjual' | 'Kadaluwarsa' | 'Rusak', note? }`
  * `GET /api/v1/stock-transactions/out/today` -> Response: `Array<{ id, name, meta, delta, tone }>`

---

### 6.8 Pemantauan Kadaluwarsa (`KadaluwarsaPage`)
* **Kebutuhan Fungsi Backend:**
  * Menghitung ringkasan jumlah *batch* pada 4 kategori (`Aman`, `Mendekati`, `Kadaluwarsa`, `Tanpa Tanggal`) beserta tren *sparkline*.
  * Menampilkan daftar seluruh *batch* yang memiliki stok > 0 dengan filter status dan pencarian, lengkap dengan perhitungan selisih hari (`Lewat X hari` atau `X hari lagi`) serta persentase umur simpan (`progressPercent`).
  * Menyediakan aksi cepat **Tarik dari Rak** untuk *batch* yang sudah kadaluwarsa (otomatis mencatat transaksi barang keluar dengan alasan `Kadaluwarsa` dan mengosongkan stok *batch* tersebut).
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/expiry/batches?status={status}&search={keyword}` -> Response: `{ summaryCards, filterChips, rows: Array<ExpiryBatchRow> }`
  * `POST /api/v1/expiry/batches/:batchId/pull` -> Menarik stok *batch* kadaluwarsa dari rak dan mencatat mutasi keluar.

---

### 6.9 Riwayat Mutasi Stok (`RiwayatStokPage`)
* **Kebutuhan Fungsi Backend:**
  * Menyediakan daftar opsi periode (mingguan/rentang tanggal) beserta ringkasan statistik periode (`total`, `masuk`, `keluar`).
  * Mengambil log mutasi stok berdasarkan periode, jenis mutasi (`Semua`, `Masuk`, `Keluar`), dan kata kunci pencarian, lalu mengelompokkannya berdasarkan tanggal transaksi (`Hari ini`, `Kemarin`, dst.) lengkap dengan informasi `endingStock` (stok akhir setelah transaksi).
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/stock-history/periods` -> Response: `Array<{ id, label, total, masuk, keluar }>`
  * `GET /api/v1/stock-history?period={periodId}&type={Masuk|Keluar|Semua}&search={keyword}` -> Response: `Array<{ id, dateHeading, items: Array<TransactionLog> }>`

---

### 6.10 Laporan & Analisis (`LaporanPage`)
* **Kebutuhan Fungsi Backend:**
  * Menghitung metrik kinerja berdasarkan rentang waktu (`Minggu ini`, `Bulan ini`, `3 bulan`):
    * Total unit barang terjual (`soldCount`).
    * Produk dengan penjualan tertinggi (`topProduct`).
    * Estimasi tingkat keuntungan (`profitRateLabel`).
    * Proporsi pembagian arus kas/stok (`modalShare` % vs `familyShare` %).
  * Mengurutkan 5 barang paling banyak keluar (`topItems`) beserta persentase batang perbandingan (`barPercent`).
  * *(Opsional)* Ekspor laporan dalam format CSV/PDF.
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/reports/summary?period={minggu-ini|bulan-ini|3-bulan}` -> Response: `{ topSubtitle, soldCount, topProduct, profitRateLabel, modalShare, familyShare, topItems }`

---

### 6.11 Pengaturan Toko & Akun (`PengaturanPage`)
* **Kebutuhan Fungsi Backend:**
  * Menyimpan dan mengambil konfigurasi toko serta preferensi sistem inventaris:
    * Identitas toko: `storeName`, `ownerName`, `address`.
    * Aturan inventaris: `nearExpiryDays` (batas hari status *Mendekati*), `showDashboardWarning`, `markNoExpiryItems`, `pickNearestBatchFirst` (FEFO otomatis).
    * Preferensi notifikasi & akun: `notifyInApp`, `username`, serta pembaruan kata sandi.
* **Endpoint yang Dibutuhkan:**
  * `GET /api/v1/settings` -> Response: `StoreSettings`
  * `PUT /api/v1/settings` — Body: `Partial<StoreSettings>` -> Memperbarui pengaturan toko & aturan kadaluwarsa.
  * `PUT /api/v1/settings/password` — Body: `{ currentPassword, newPassword }` -> Mengganti kata sandi akun.

---

## 7. Aturan Bisnis & Logika Perhitungan Backend

Agar perilaku *backend* selaras 100% dengan ekspektasi antarmuka *frontend*:

1. **Penentuan Status Kadaluwarsa per Batch:**
   * Jika `expiryDate === null` -> Status = **`Tanpa Tanggal`**.
   * Jika `expiryDate < today` -> Status = **`Kadaluwarsa`** (`remainingText = "Lewat {selisihHari} hari"`).
   * Jika `0 <= (expiryDate - today) <= settings.nearExpiryDays` (bawaan `30` hari) -> Status = **`Mendekati`** (`remainingText = "{selisihHari} hari lagi"`).
   * Jika `(expiryDate - today) > settings.nearExpiryDays` -> Status = **`Aman`** (`remainingText = "{selisihHari} hari lagi"`).
2. **Penentuan Status Master Barang (`Product.status`):**
   * Diambil dari status *batch* aktif (`quantity > 0`) dengan tingkat urgensi tertinggi, dengan urutan prioritas:
     `Kadaluwarsa` > `Mendekati` > `Aman` > `Tanpa Tanggal`.
3. **Prioritas Pengeluaran Barang (FEFO):**
   * Saat `settings.pickNearestBatchFirst === true`, *endpoint* `GET /api/v1/products/:id/batches` wajib mengurutkan *batch* dengan tanggal kadaluwarsa paling awal di urutan pertama (`isPriority: true`), diikuti *batch* dengan tanggal kadaluwarsa lebih lama, dan *batch* `Tanpa Tanggal` di urutan terakhir.

---

## 8. Skema Model Data Utama

```text
+-------------------+       1 : N       +--------------------+
|     Product       |------------------>|    ProductBatch    |
+-------------------+                   +--------------------+
| id (PK, BRG-XXX)  |                   | id (PK)            |
| code (Unique)     |                   | productId (FK)     |
| name              |                   | label (Batch #1)   |
| category          |                   | entryDate          |
| stock (Total)     |                   | quantity (Sisa)    |
| unit              |                   | expiryDate (Null?) |
| status            |                   | status             |
+-------------------+                   +--------------------+
         |                                        |
         | 1 : N                                  | 1 : N
         v                                        v
+------------------------------------------------------------+
|                      StockTransaction                      |
+------------------------------------------------------------+
| id (PK, TRX-XXX)                                           |
| productId (FK)                                             |
| batchId (FK)                                               |
| type ('Masuk' | 'Keluar')                                  |
| quantity                                                   |
| endingStock (Saldo stok barang setelah transaksi)          |
| reason / note ('Terjual' | 'Kadaluwarsa' | 'Exp. ...')     |
| createdAt (Timestamp)                                      |
+------------------------------------------------------------+
```