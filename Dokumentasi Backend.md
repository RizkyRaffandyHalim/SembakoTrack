# Dokumentasi Integrasi Backend & Data Layer — SembakoTrack

Dokumen ini merangkum seluruh arsitektur penghubung (*data layer*), kontrak endpoint API, aturan perhitungan status kedaluwarsa, serta sinkronisasi *state* antar-komponen yang telah diimplementasikan pada aplikasi **SembakoTrack** berbasis SQLite.

---

## 1. Gambaran Umum Arsitektur

Seluruh halaman *frontend* tidak lagi bergantung pada data statis/dummy secara langsung. Komunikasi antara UI (`src/pages/*` dan `src/components/*`) dengan backend SQLite dipusatkan melalui dua lapisan utama:

1. **`src/services/api.js`** — Lapisan pemanggil HTTP (`fetch`) ke endpoint REST API backend.
2. **`src/data/dummyInventory.js`** — Lapisan *adapter* & *normalizer* yang mengambil data mentah dari `api.js`, menghitung status bisnis (FEFO, sisa hari kedaluwarsa, konversi zona waktu WIB), dan memformatnya agar langsung siap dirender oleh komponen UI.

```text
[ Komponen UI / Pages ]  <--->  [ dummyInventory.js (Adapter & Logic) ]  <--->  [ api.js ]  <--->  [ Backend + SQLite ]
```

---

## 2. Daftar Fungsi Utama di `src/data/dummyInventory.js`

Setiap halaman memanggil fungsi *fetcher* masing-masing saat komponen dimuat (`useEffect`):

| Fungsi | Halaman / Komponen Pengguna | Sumber API Backend | Tugas Utama & Transformasi Data |
| :--- | :--- | :--- | :--- |
| `fetchDashboardData()` | `DashboardPage.jsx`, `Topbar.jsx` | `getDashboard()`, `getExpiryBatches()`, `getStockMovements()`, `fetchSettingsData()` | Menghitung ringkasan stok, grafik batang 7 hari (`Sen`–`Min`), daftar **Perlu Diperiksa** (urut kedaluwarsa terdekat), **Aktivitas Terbaru**, serta sapaan waktu dinamis sesuai `ownerName`. |
| `fetchDataBarangData()` | `DataBarangPage.jsx`, `Topbar.jsx` | `getProducts()`, `getExpiryBatches()` | Menggabungkan master produk dengan *batch* aktif untuk menentukan tanggal kedaluwarsa terdekat dan menghitung badge status (`Aman`, `Mendekati`, `Kadaluwarsa`, `Tanpa Tanggal`). |
| `fetchDetailBarangData(id)` | `DetailBarangPage.jsx` | `getProductById(id)` | Mendukung pencarian berdasarkan kode barang (`BRG-001`) maupun ID numerik SQLite, memetakan daftar *batch* aktif, peringatan FEFO, dan riwayat mutasi produk. |
| `fetchBarangMasukData()` | `BarangMasukPage.jsx` | `getProducts()`, `getStockMovements()` | Menyediakan katalog barang untuk form input masuk dan menyaring riwayat transaksi `Masuk` hari ini (waktu WIB). |
| `fetchBarangKeluarData()` | `BarangKeluarPage.jsx` | `getProducts()`, `getExpiryBatches()`, `getStockMovements()` | Menyediakan katalog barang, menyusun urutan prioritas pengeluaran **FEFO** (*First Expired, First Out*) per produk, dan menampilkan transaksi `Keluar`. |
| `fetchKadaluwarsaData()` | `KadaluwarsaPage.jsx`, `Sidebar.jsx` | `getExpiryBatches()` | Menghitung selisih hari dari tanggal hari ini terhadap `expiryDate` tiap *batch*, menentukan warna *progress bar*, dan menghitung jumlah per kategori status. |
| `fetchRiwayatStokData()` | `RiwayatStokPage.jsx` | `getStockMovements()` | Mengelompokkan seluruh log mutasi stok berdasarkan tanggal lokal **WIB (`Asia/Jakarta`)** dan membedakan transaksi keluar normal vs penarikan barang kedaluwarsa. |
| `fetchLaporanData(period)` | `LaporanPage.jsx` | `getReportSummary()` | Mengonversi filter tab (`Minggu ini`, `Bulan ini`, `3 bulan`) menjadi parameter `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` dan menghitung persentase bar 5 produk terlaris. |
| `fetchSettingsData()` & `saveSettingsData()` | `PengaturanPage.jsx`, `Sidebar.jsx` | `getSettings()`, `updateSettings()` | Mengambil dan menyimpan profil toko (`storeName`, `ownerName`, `address`), batas hari mendekati kedaluwarsa (`nearExpiryDays`), serta opsi perilaku sistem. |

---

## 3. Aturan Bisnis & Normalisasi Data Penting

Frontend perlu memperhatikan aturan berikut agar tampilan selalu konsisten dengan database:

### A. Perhitungan Status Kedaluwarsa Dinamis
Endpoint master produk (`GET /api/products`) hanya menyimpan data pokok produk. Status pada tabel **Data Barang** dan kartu **Perlu Diperiksa** dihitung secara otomatis dari *batch* aktif (`quantity > 0`) berdasarkan batas hari peringatan di pengaturan (`nearExpiryDays`, bawaan `30` hari):
* **`Kadaluwarsa`**: `expiryDate < hari ini` (`diffDays < 0`).
* **`Mendekati`**: `0 <= diffDays <= nearExpiryDays`.
* **`Aman`**: `diffDays > nearExpiryDays`.
* **`Tanpa Tanggal`**: `expiryDate` kosong atau bernilai `'Tidak tertera'`.

### B. Konversi Waktu UTC SQLite ke WIB (`Asia/Jakarta`)
Timestamp dari SQLite berformat UTC (`YYYY-MM-DD HH:MM:SS`). Fungsi internal `parseSqliteUtcDate()`, `formatWibTime()`, dan `formatWibDateKey()` otomatis menambahkan penanda zona waktu `Z` dan mengonversinya ke zona `Asia/Jakarta` agar jam transaksi (`08.15`) dan pengelompokan tanggal harian di **Riwayat Stok** tidak bergeser 7 jam.

### C. Pemetaan ID Produk (`id` vs `dbId`)
* **`dbId`**: ID integer asli (*primary key* di SQLite), digunakan saat mengirim payload `POST` / `PUT` / `DELETE` ke backend.
* **`id` / `code`**: Kode tampilan yang ramah pengguna (misalnya `BRG-001`), digunakan pada URL halaman detail (`/data-barang/BRG-001`) dan pencarian.

---

## 4. Sinkronisasi Global Antar-Komponen (Tanpa Refresh)

Karena `Topbar` dan `Sidebar` dipasang di dalam masing-masing halaman, beberapa mekanisme penyimpanan browser (`localStorage` & `CustomEvent`) digunakan agar status tetap sinkron saat berpindah halaman:

1. **Status Notifikasi Lonceng (`Topbar.jsx`)**
   * Daftar notifikasi diambil langsung dari `fetchDashboardData().dashboardNeedsAttention`.
   * Daftar ID notifikasi yang sudah diklik/dibaca disimpan pada `localStorage` dengan kunci **`sembakotrack_read_notifs`**, sehingga tanda titik/angka merah tidak muncul kembali saat berpindah rute.
2. **Logo Toko (`PengaturanPage.jsx` & `Sidebar.jsx`)**
   * Gambar logo yang diunggah di halaman Pengaturan (maks. 1 MB, format Base64) disimpan ke `localStorage` dengan kunci **`sembakotrack_store_logo`**.
   * Saat disimpan, sistem memicu *event* **`store-logo-updated`** agar komponen `Sidebar.jsx` langsung mengganti ikon toko dengan logo baru secara *real-time*.
3. **Profil Toko & Nama Pemilik (`PengaturanPage.jsx`, `Sidebar.jsx`, `DashboardPage.jsx`)**
   * Saat `saveSettingsData()` berhasil menyimpan ke SQLite, sistem memicu *event* **`store-profile-updated`**.
   * `Sidebar.jsx` mendengarkan *event* ini untuk memperbarui nama toko, nama pemilik, dan inisial avatar secara langsung tanpa memuat ulang halaman.
   * `username` disimpan ke database sekaligus dicadangkan di `localStorage` (**`sembakotrack_username`**) dengan nilai bawaan otomatis dari nama pemilik bila kolom di backend belum terisi.
4. **Pencarian Global (`Topbar.jsx` -> `DataBarangPage.jsx`)**
   * Kotak pencarian di `Topbar.jsx` menyaring katalog asli dari `fetchDataBarangData()`.
   * Jika pengguna menekan `Enter`, aplikasi mengarahkan ke `/data-barang?search=<kata_kunci>`, yang langsung dibaca oleh `DataBarangPage.jsx` melalui `useSearchParams()`.

---

## 5. Catatan Penting untuk Pengembangan Frontend Selanjutnya

* **Jangan gunakan konstanta array dummy lama** (seperti `dataBarangItems`, `kadaluwarsaBatchRows`, atau `defaultNotifications`) untuk merender UI utama; gunakan hanya sebagai nilai awal (*initial state*) sebelum `Promise` dari fungsi `fetch*Data()` selesai.
* **Dependency Array `useMemo`:** Pastikan setiap `useMemo` yang menyaring data hasil *fetch* API selalu menyertakan *state* datanya di dalam array *dependency* (contoh: `[searchQuery, dashboardNeedsAttention]`).
* **Penanganan `useState` / Hooks:** Semua pemanggilan *hook* React wajib berada di tingkat atas fungsi komponen UI, bukan di dalam fungsi *helper* async di `dummyInventory.js`.