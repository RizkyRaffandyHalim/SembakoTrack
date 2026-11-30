// backend/routes/generalRoutes.js
import express from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// Pastikan folder uploads tersedia
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Konfigurasi penyimpanan & validasi file logo (PNG/JPG, maks 1 MB sesuai dokumen)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `store-logo-${Date.now()}${ext}`);
  },
});

const uploadLogo = multer({
  storage,
  limits: { fileSize: 1 * 1024 * 1024 }, // Maksimal 1 MB
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/jpg"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Format file harus PNG atau JPG"));
    }
  },
});

const router = express.Router();

// ==========================================
// A. MODUL AUTENTIKASI
// ==========================================

// 1. POST /api/auth/login - Masuk ke aplikasi
router.post("/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        status: "error",
        message: "Username dan password wajib diisi",
      });
    }

    const userRes = await db.execute({
      sql: "SELECT * FROM users WHERE username = ? AND isActive = 1",
      args: [username],
    });

    if (userRes.rows.length === 0) {
      return res.status(401).json({
        status: "error",
        message: "Username tidak ditemukan atau akun tidak aktif",
      });
    }

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return res.status(401).json({
        status: "error",
        message: "Kata sandi salah",
      });
    }

    res.json({
      status: "success",
      message: "Login berhasil",
      token: `session-${user.id}-${Date.now()}`,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        roleLabel: user.roleLabel,
        initials: user.initials,
      },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 2. PUT /api/auth/password - Ubah kata sandi akun
router.put("/auth/password", async (req, res) => {
  try {
    const { userId, username, oldPassword, newPassword } = req.body;

    if ((!userId && !username) || !oldPassword || !newPassword) {
      return res.status(400).json({
        status: "error",
        message: "Identitas akun, kata sandi lama, dan kata sandi baru wajib diisi",
      });
    }

    const userRes = userId
      ? await db.execute({ sql: "SELECT * FROM users WHERE id = ?", args: [userId] })
      : await db.execute({ sql: "SELECT * FROM users WHERE username = ?", args: [username] });

    if (userRes.rows.length === 0) {
      return res.status(404).json({ status: "error", message: "Pengguna tidak ditemukan" });
    }

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);

    if (!isMatch) {
      return res.status(401).json({ status: "error", message: "Kata sandi lama tidak sesuai" });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.execute({
      sql: "UPDATE users SET passwordHash = ? WHERE id = ?",
      args: [newHash, user.id],
    });

    res.json({ status: "success", message: "Kata sandi berhasil diperbarui" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 3. POST /api/auth/logout - Keluar dari sesi
router.post("/auth/logout", (req, res) => {
  res.json({ status: "success", message: "Logout berhasil" });
});

// ==========================================
// B. MODUL DASHBOARD
// ==========================================

// 4. GET /api/dashboard - Ringkasan kondisi persediaan toko
router.get("/dashboard", async (req, res) => {
  try {
    // Total jenis barang
    const totalProductsRes = await db.execute("SELECT COUNT(*) as total FROM products");
    const totalProducts = Number(totalProductsRes.rows[0].total);

    // Total kuantitas barang masuk & keluar
    const stockInRes = await db.execute(
      "SELECT COALESCE(SUM(quantityDelta), 0) as total FROM stock_movements WHERE movementType = 'Masuk'"
    );
    const stockOutRes = await db.execute(
      "SELECT COALESCE(SUM(ABS(quantityDelta)), 0) as total FROM stock_movements WHERE movementType = 'Keluar'"
    );

    // Hitung status kedaluwarsa per batch aktif
    const settingsRes = await db.execute("SELECT nearExpiryDays FROM store_settings LIMIT 1");
    const nearExpiryDays = settingsRes.rows.length > 0 ? Number(settingsRes.rows[0].nearExpiryDays) : 7;

    const batchesRes = await db.execute(`
      SELECT pb.*, p.name AS productName, p.unit
      FROM product_batches pb
      JOIN products p ON pb.productId = p.id
      WHERE pb.quantity > 0 AND pb.pulledAt IS NULL
    `);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiryBreakdown = { Aman: 0, Mendekati: 0, Kedaluwarsa: 0, "Tanpa Tanggal": 0 };
    const attentionItems = [];

    for (const batch of batchesRes.rows) {
      if (!batch.expiryDate) {
        expiryBreakdown["Tanpa Tanggal"] += 1;
        continue;
      }

      const expDate = new Date(batch.expiryDate);
      expDate.setHours(0, 0, 0, 0);
      const daysRemaining = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (daysRemaining < 0) {
        expiryBreakdown.Kedaluwarsa += 1;
        attentionItems.push({ ...batch, status: "Kedaluwarsa", daysRemaining });
      } else if (daysRemaining <= nearExpiryDays) {
        expiryBreakdown.Mendekati += 1;
        attentionItems.push({ ...batch, status: "Mendekati", daysRemaining });
      } else {
        expiryBreakdown.Aman += 1;
      }
    }

    // 5 aktivitas stok terbaru
    const recentActivitiesRes = await db.execute(`
      SELECT sm.*, p.name AS productName, p.unit
      FROM stock_movements sm
      JOIN products p ON sm.productId = p.id
      ORDER BY sm.occurredAt DESC, sm.id DESC
      LIMIT 5
    `);

    // Arus stok harian (7 hari terakhir)
    const dailyFlowRes = await db.execute(`
      SELECT 
        DATE(occurredAt) AS date,
        SUM(CASE WHEN movementType = 'Masuk' THEN quantityDelta ELSE 0 END) AS stockIn,
        SUM(CASE WHEN movementType = 'Keluar' THEN ABS(quantityDelta) ELSE 0 END) AS stockOut
      FROM stock_movements
      GROUP BY DATE(occurredAt)
      ORDER BY date DESC
      LIMIT 7
    `);

    res.json({
      status: "success",
      data: {
        summary: {
          totalProducts,
          totalStockIn: Number(stockInRes.rows[0].total),
          totalStockOut: Number(stockOutRes.rows[0].total),
          needAttentionCount: attentionItems.length,
        },
        expiryBreakdown,
        attentionItems: attentionItems.slice(0, 5),
        dailyFlow: dailyFlowRes.rows.reverse(),
        recentActivities: recentActivitiesRes.rows,
      },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// ==========================================
// C. MODUL PENGATURAN TOKO
// ==========================================

// 5. GET /api/settings - Ambil profil toko & preferensi aplikasi
router.get("/settings", async (req, res) => {
  try {
    const result = await db.execute("SELECT * FROM store_settings LIMIT 1");
    res.json({
      status: "success",
      data: result.rows[0] || null,
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 6. PUT /api/settings - Perbarui profil toko & batas hari kedaluwarsa
router.put("/settings", async (req, res) => {
  try {
    const existingRes = await db.execute("SELECT * FROM store_settings LIMIT 1");
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ status: "error", message: "Data pengaturan tidak ditemukan" });
    }

    const current = existingRes.rows[0];
    const {
      storeName,
      ownerName,
      address,
      nearExpiryDays,
      showDashboardWarning,
      markNoExpiryItems,
      pickNearestBatchFirst,
      notifyInApp,
    } = req.body;

    await db.execute({
      sql: `UPDATE store_settings SET
              storeName = ?,
              ownerName = ?,
              address = ?,
              nearExpiryDays = ?,
              showDashboardWarning = ?,
              markNoExpiryItems = ?,
              pickNearestBatchFirst = ?,
              notifyInApp = ?,
              updatedAt = CURRENT_TIMESTAMP
            WHERE id = ?`,
      args: [
        storeName !== undefined ? storeName : current.storeName,
        ownerName !== undefined ? ownerName : current.ownerName,
        address !== undefined ? address : current.address,
        nearExpiryDays !== undefined ? Number(nearExpiryDays) : current.nearExpiryDays,
        showDashboardWarning !== undefined ? (showDashboardWarning ? 1 : 0) : current.showDashboardWarning,
        markNoExpiryItems !== undefined ? (markNoExpiryItems ? 1 : 0) : current.markNoExpiryItems,
        pickNearestBatchFirst !== undefined ? (pickNearestBatchFirst ? 1 : 0) : current.pickNearestBatchFirst,
        notifyInApp !== undefined ? (notifyInApp ? 1 : 0) : current.notifyInApp,
        current.id,
      ],
    });

    const updatedRes = await db.execute({
      sql: "SELECT * FROM store_settings WHERE id = ?",
      args: [current.id],
    });

    res.json({
      status: "success",
      message: "Pengaturan toko berhasil disimpan",
      data: updatedRes.rows[0],
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});
// ==========================================
// D. MODUL LAPORAN & UPLOAD LOGO
// ==========================================

// 7. GET /api/reports/summary - Ringkasan laporan & peringkat 5 produk terlaris
router.get("/reports/summary", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let dateFilter = "";
    const args = [];

    if (startDate) {
      dateFilter += " AND DATE(sm.occurredAt) >= DATE(?)";
      args.push(startDate);
    }
    if (endDate) {
      dateFilter += " AND DATE(sm.occurredAt) <= DATE(?)";
      args.push(endDate);
    }

    // Total barang keluar (terjual) pada periode tersebut
    const soldRes = await db.execute({
      sql: `SELECT COALESCE(SUM(ABS(sm.quantityDelta)), 0) AS totalSold
            FROM stock_movements sm
            WHERE sm.movementType = 'Keluar' ${dateFilter}`,
      args,
    });

    // Peringkat 5 produk dengan pengeluaran terbanyak (terlaris)
    const topProductsRes = await db.execute({
      sql: `SELECT p.id, p.name, p.category, p.unit, SUM(ABS(sm.quantityDelta)) AS totalOut
            FROM stock_movements sm
            JOIN products p ON sm.productId = p.id
            WHERE sm.movementType = 'Keluar' ${dateFilter}
            GROUP BY p.id
            ORDER BY totalOut DESC
            LIMIT 5`,
      args,
    });

    const topProduct = topProductsRes.rows.length > 0 ? topProductsRes.rows[0] : null;

    res.json({
      status: "success",
      data: {
        totalItemsSold: Number(soldRes.rows[0].totalSold),
        topProduct,
        topFiveProducts: topProductsRes.rows,
      },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 8. POST /api/settings/logo - Unggah logo toko (PNG/JPG maks 1MB)
router.post("/settings/logo", (req, res) => {
  uploadLogo.single("logo")(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ status: "error", message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ status: "error", message: "File gambar logo wajib dipilih" });
    }

    try {
      const logoUrl = `/uploads/${req.file.filename}`;
      await db.execute({
        sql: "UPDATE store_settings SET logoUrl = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = 1",
        args: [logoUrl],
      });

      res.json({
        status: "success",
        message: "Logo toko berhasil diunggah",
        data: { logoUrl },
      });
    } catch (dbErr) {
      res.status(500).json({ status: "error", message: dbErr.message });
    }
  });
});

export default router;