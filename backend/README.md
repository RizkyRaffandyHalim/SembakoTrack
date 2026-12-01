# SembakoTrack Backend (PostgreSQL)

REST API Express + PostgreSQL untuk aplikasi SembakoTrack.

## Prasyarat
- Node.js 18+
- PostgreSQL 14+

## Setup
1. Salin `.env.example` menjadi `.env` dan sesuaikan kredensial PostgreSQL (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`).
2. Pastikan database `sembakotrack` sudah dibuat di PostgreSQL (`createdb sembakotrack`).
3. Instal dependensi:
   ```bash
   npm install
   ```
4. Jalankan migrasi dan seeder:
   ```bash
   npm run migrate
   npm run seed
   ```
5. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```

## Akun Default Seeder
- **Username:** `affan.sembako`
- **Password:** `sembako123` (dapat diubah via env `DEFAULT_ADMIN_PASSWORD` sebelum menjalankan `npm run seed`)

## Endpoint Autentikasi
- `POST /api/v1/auth/login` — Body: `{ username, password, rememberMe }`
- `POST /api/v1/auth/logout` — Menghapus cookie sesi
- `GET /api/v1/auth/me` — Mengambil data sesi pengguna aktif & profil toko
- `GET /api/v1/health` — Cek status server & koneksi PostgreSQL
