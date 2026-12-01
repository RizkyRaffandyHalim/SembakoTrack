import app from './src/app.js';
import { env } from './src/config/env.js';
import { checkDatabaseConnection } from './src/config/db.js';

async function startServer() {
  try {
    await checkDatabaseConnection();
    console.log('Koneksi PostgreSQL berhasil.');
  } catch (error) {
    console.warn(
      'Peringatan: Belum dapat terhubung ke PostgreSQL saat startup:',
      error.message
    );
  }

  app.listen(env.port, () => {
    console.log(`SembakoTrack Backend berjalan di http://localhost:${env.port}`);
  });
}

startServer();
