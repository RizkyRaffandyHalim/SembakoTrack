# SembakoTrack Backend

REST API Express dengan PostgreSQL. Prasyarat: Node.js 22.12 atau lebih baru dan PostgreSQL 14 atau lebih baru.

## Setup lokal

Jalankan dari folder `backend`:

```powershell
npm ci
Copy-Item .env.example .env
```

Isi `.env` dengan kredensial database lokal, `JWT_SECRET` acak minimal 32 karakter, serta `DEFAULT_ADMIN_PASSWORD` unik minimal 12 karakter. `DATABASE_URL` boleh diisi sebagai alternatif konfigurasi `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, dan `DB_PASSWORD`.

Buat database PostgreSQL `sembakotrack`, lalu jalankan:

```powershell
npm run migrate
npm run seed
npm run dev
```

Seeder membuat akun demo `affan.sembako` dan `ibrahim.faris`; keduanya memakai password dari `DEFAULT_ADMIN_PASSWORD`. Seeder hanya untuk development/demo, jangan gunakan akun demo pada deployment production.
Mengubah nilai environment tidak mengganti password akun yang sudah tersimpan di database; ubah password akun lama secara terpisah.

## Endpoint

- `GET /api/v1/health` — status server dan koneksi database
- `GET /api/v1/auth/login-highlights` — ringkasan terbatas yang ditampilkan pada halaman login
- `POST /api/v1/auth/login` — masuk
- `POST /api/v1/auth/logout` — keluar
- `GET /api/v1/auth/me` — sesi pengguna aktif

Endpoint aplikasi lainnya berada di bawah `/api/v1`. Detail kontrak tersedia di `frontend/Dokumentasi Frontend.md`.

## Konfigurasi production

Atur `NODE_ENV=production`, `DATABASE_URL` (atau variabel `DB_*`), `JWT_SECRET` acak minimal 32 karakter, dan `CORS_ORIGIN` ke origin frontend yang tepat di secret/environment manager hosting. Jangan jalankan seeder demo pada database production.

Jangan commit `.env` atau kredensial. Gunakan `.env.example` hanya sebagai template tanpa nilai rahasia.
