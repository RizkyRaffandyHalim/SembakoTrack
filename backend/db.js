import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

export const db = createClient({
  url: process.env.DATABASE_URL || "file:sembakotrack.db",
  authToken: process.env.DATABASE_AUTH_TOKEN, // Dipakai nanti saat pindah ke Turso
});

export async function initDatabase() {
  // 1. Buat 5 tabel utama sesuai dokumen analisis
  await db.batch([
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      fullName TEXT NOT NULL,
      roleLabel TEXT DEFAULT 'Pemilik Toko',
      initials TEXT,
      isActive INTEGER DEFAULT 1
    )`,
    `CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      storeName TEXT DEFAULT 'Toko Sembako Berkah',
      ownerName TEXT DEFAULT 'Pemilik Toko',
      address TEXT DEFAULT 'Jakarta',
      logoUrl TEXT,
      nearExpiryDays INTEGER DEFAULT 7,
      showDashboardWarning INTEGER DEFAULT 1,
      markNoExpiryItems INTEGER DEFAULT 1,
      pickNearestBatchFirst INTEGER DEFAULT 1,
      notifyInApp INTEGER DEFAULT 1,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit TEXT NOT NULL,
      currentStock INTEGER DEFAULT 0,
      nearestExpiryDate TEXT,
      status TEXT DEFAULT 'Aman',
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS product_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL,
      batchLabel TEXT,
      entryDate TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      expiryDate TEXT,
      status TEXT DEFAULT 'Aman',
      pulledAt TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (productId) REFERENCES products(id)
    )`,
    `CREATE TABLE IF NOT EXISTS stock_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL,
      batchId INTEGER,
      movementType TEXT NOT NULL,
      quantityDelta INTEGER NOT NULL,
      endingStock INTEGER NOT NULL,
      note TEXT,
      occurredAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (productId) REFERENCES products(id)
    )`
  ]);

  // 2. Isi pengaturan toko default jika belum ada
  const settingsCheck = await db.execute("SELECT COUNT(*) as total FROM store_settings");
  if (settingsCheck.rows[0].total === 0) {
    await db.execute(
      "INSERT INTO store_settings (storeName, ownerName, nearExpiryDays) VALUES ('Toko SembakoTrack', 'Admin Toko', 7)"
    );
  }

  // 3. Isi akun login default (username: admin, password: admin123) jika belum ada
  const userCheck = await db.execute("SELECT COUNT(*) as total FROM users");
  if (userCheck.rows[0].total === 0) {
    const hash = await bcrypt.hash("admin123", 10);
    await db.execute({
      sql: "INSERT INTO users (username, passwordHash, fullName, initials) VALUES (?, ?, ?, ?)",
      args: ["admin", hash, "Admin SembakoTrack", "AS"],
    });
  }

  console.log("✅ Database SQLite siap digunakan!");
}