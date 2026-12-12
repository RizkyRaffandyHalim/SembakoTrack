# SembakoTrack

Aplikasi pencatatan stok sembako dengan frontend React + Vite dan REST API Express + PostgreSQL.

## Prasyarat

- Node.js 22.12 atau lebih baru
- PostgreSQL 14 atau lebih baru

## Instalasi lokal

Pasang dependensi dari root dan masing-masing aplikasi:

```powershell
npm ci
Set-Location backend
npm ci
Copy-Item .env.example .env
```

Isi `backend/.env` dengan konfigurasi PostgreSQL lokal, `JWT_SECRET` acak minimal 32 karakter, dan `DEFAULT_ADMIN_PASSWORD` unik minimal 12 karakter. Buat database PostgreSQL dengan nama yang sama seperti `DB_NAME` atau `DATABASE_URL`.

Jalankan migrasi dan seeder dari folder `backend`:

```powershell
npm run migrate
npm run seed
```

Seeder membuat akun demo; jangan gunakan akun demo pada production.

Salin template frontend dan atur URL API:

```powershell
Set-Location ..\frontend
npm ci
Copy-Item .env.example .env.local
```

Pastikan `VITE_API_BASE_URL` di `frontend/.env.local` menunjuk ke backend, secara default `http://localhost:8000/api/v1`.

Jalankan backend dan frontend di terminal terpisah:

```powershell
# Terminal 1
Set-Location backend
npm run dev
```

```powershell
# Terminal 2
Set-Location frontend
npm run dev
```

## Pemeriksaan sebelum push

Jalankan pemeriksaan frontend:

```powershell
Set-Location frontend
npm run lint
npm run build
```

Sebelum push, periksa perubahan dan pastikan file lokal tidak ikut staged:

```powershell
git status --short
git diff --check
git diff --cached --check
git check-ignore -v backend/.env frontend/.env.local
```

## Keamanan konfigurasi

- File `.env`, file environment lokal/production, build output, dependency folders, dan state Vercel lokal diabaikan oleh Git.
- File `.env.example` hanya berisi placeholder; jangan menaruh password, token, private key, atau URL database berkredensial ke dalamnya.
- Jangan menaruh secret pada variabel frontend `VITE_*`; variabel tersebut menjadi bagian dari bundle browser.
- Di production, simpan `DATABASE_URL`, `JWT_SECRET`, password seeder, dan konfigurasi origin sebagai environment secrets pada platform hosting. Gunakan `CORS_ORIGIN` yang hanya menunjuk ke domain frontend yang benar.
- Jangan jalankan seeder demo pada database production.
- Jika kredensial pernah masuk ke commit, rotasi kredensialnya. Menghapusnya dari file saat ini tidak menghapusnya dari riwayat Git.

Lihat [backend/README.md](backend/README.md), [frontend/README.md](frontend/README.md), dan [frontend/Dokumentasi Frontend.md](frontend/Dokumentasi%20Frontend.md) untuk detail tiap bagian.
