# SembakoTrack Frontend

Frontend React + Vite untuk SembakoTrack. Prasyarat: Node.js 22.12 atau lebih baru.

## Instalasi dan development

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Isi `VITE_API_BASE_URL` di `.env.local` dengan URL API backend, misalnya:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Untuk production, atur `VITE_API_BASE_URL` di environment hosting dan arahkan ke backend yang benar. Jangan masukkan kredensial atau secret ke variabel `VITE_*`; nilainya disertakan dalam bundle browser.

## Pemeriksaan

```powershell
npm run lint
npm run build
npm run preview
```

Konfigurasi Vercel untuk fallback routing SPA ada di `vercel.json`.
