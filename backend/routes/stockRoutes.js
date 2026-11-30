import express from "express";
import { db } from "../db.js";

const router = express.Router();

// Fungsi bantu untuk memperbarui total stok & tanggal kedaluwarsa terdekat pada tabel products
async function syncProductSummary(productId) {
  const batchesRes = await db.execute({
    sql: `SELECT quantity, expiryDate FROM product_batches 
          WHERE productId = ? AND quantity > 0 AND pulledAt IS NULL
          ORDER BY CASE WHEN expiryDate IS NULL OR expiryDate = '' THEN 1 ELSE 0 END, expiryDate ASC`,
    args: [productId],
  });

  const totalStock = batchesRes.rows.reduce((sum, b) => sum + Number(b.quantity), 0);
  const nearestBatch = batchesRes.rows.find((b) => b.expiryDate && b.expiryDate !== "");
  const nearestExpiry = nearestBatch ? nearestBatch.expiryDate : null;

  await db.execute({
    sql: `UPDATE products 
          SET currentStock = ?, nearestExpiryDate = ?, updatedAt = CURRENT_TIMESTAMP 
          WHERE id = ?`,
    args: [totalStock, nearestExpiry, productId],
  });

  return totalStock;
}

// 1. POST /api/stock-movements/in - Catat Barang Masuk & Buat Batch Baru
router.post("/stock-movements/in", async (req, res) => {
  try {
    const { productId, quantity, entryDate, expiryDate, note } = req.body;
    const qty = Number(quantity);

    if (!productId || !qty || qty <= 0) {
      return res.status(400).json({
        status: "error",
        message: "productId dan jumlah barang (lebih dari 0) wajib diisi",
      });
    }

    const productCheck = await db.execute({
      sql: "SELECT id FROM products WHERE id = ?",
      args: [productId],
    });
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ status: "error", message: "Produk tidak ditemukan" });
    }

    const dateIn = entryDate || new Date().toISOString().split("T")[0];
    const batchLabel = `BATCH-${Date.now().toString().slice(-6)}`;

    // Buat batch persediaan baru
    const batchResult = await db.execute({
      sql: `INSERT INTO product_batches (productId, batchLabel, entryDate, quantity, expiryDate, status) 
            VALUES (?, ?, ?, ?, ?, 'Aman')`,
      args: [productId, batchLabel, dateIn, qty, expiryDate || null],
    });
    const newBatchId = Number(batchResult.lastInsertRowid);

    // Hitung ulang stok akhir produk
    const endingStock = await syncProductSummary(productId);

    // Catat riwayat transaksi
    await db.execute({
      sql: `INSERT INTO stock_movements (productId, batchId, movementType, quantityDelta, endingStock, note) 
            VALUES (?, ?, 'Masuk', ?, ?, ?)`,
      args: [productId, newBatchId, qty, endingStock, note || "Barang masuk"],
    });

    res.status(201).json({
      status: "success",
      message: "Barang masuk berhasil dicatat",
      data: { batchId: newBatchId, batchLabel, endingStock },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 2. POST /api/stock-movements/out - Catat Barang Keluar (Otomatis FEFO)
router.post("/stock-movements/out", async (req, res) => {
  try {
    const { productId, batchId, quantity, reason, note } = req.body;
    const qtyNeeded = Number(quantity);

    if (!productId || !qtyNeeded || qtyNeeded <= 0) {
      return res.status(400).json({
        status: "error",
        message: "productId dan jumlah keluar (lebih dari 0) wajib diisi",
      });
    }

    const productRes = await db.execute({
      sql: "SELECT * FROM products WHERE id = ?",
      args: [productId],
    });
    if (productRes.rows.length === 0) {
      return res.status(404).json({ status: "error", message: "Produk tidak ditemukan" });
    }

    const currentStock = Number(productRes.rows[0].currentStock);
    if (currentStock < qtyNeeded) {
      return res.status(400).json({
        status: "error",
        message: `Stok tidak mencukupi (tersedia: ${currentStock})`,
      });
    }

    // Ambil batch aktif; jika batchId spesifik tidak dipilih, urutkan berdasarkan FEFO (expiryDate terdekat dulu)
    let batchesQuery;
    if (batchId) {
      batchesQuery = await db.execute({
        sql: "SELECT * FROM product_batches WHERE id = ? AND productId = ? AND quantity > 0 AND pulledAt IS NULL",
        args: [batchId, productId],
      });
    } else {
      batchesQuery = await db.execute({
        sql: `SELECT * FROM product_batches 
              WHERE productId = ? AND quantity > 0 AND pulledAt IS NULL
              ORDER BY CASE WHEN expiryDate IS NULL OR expiryDate = '' THEN 1 ELSE 0 END, expiryDate ASC, id ASC`,
        args: [productId],
      });
    }

    let remainingToDeduct = qtyNeeded;
    let firstUsedBatchId = null;

    for (const batch of batchesQuery.rows) {
      if (remainingToDeduct <= 0) break;
      if (!firstUsedBatchId) firstUsedBatchId = batch.id;

      const available = Number(batch.quantity);
      const deduct = Math.min(available, remainingToDeduct);
      const newBatchQty = available - deduct;

      await db.execute({
        sql: "UPDATE product_batches SET quantity = ? WHERE id = ?",
        args: [newBatchQty, batch.id],
      });

      remainingToDeduct -= deduct;
    }

    if (remainingToDeduct > 0) {
      return res.status(400).json({
        status: "error",
        message: "Stok pada batch yang dipilih tidak mencukupi",
      });
    }

    const endingStock = await syncProductSummary(productId);
    const movementNote = note || reason || "Barang keluar";

    await db.execute({
      sql: `INSERT INTO stock_movements (productId, batchId, movementType, quantityDelta, endingStock, note) 
            VALUES (?, ?, 'Keluar', ?, ?, ?)`,
      args: [productId, firstUsedBatchId, -qtyNeeded, endingStock, movementNote],
    });

    res.json({
      status: "success",
      message: "Barang keluar berhasil diproses (FEFO)",
      data: { productId, deducted: qtyNeeded, endingStock },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 3. GET /api/stock-movements - Ambil Riwayat Pergerakan Stok
router.get("/stock-movements", async (req, res) => {
  try {
    const { type, search, startDate, endDate } = req.query;
    let sql = `
      SELECT sm.*, p.name AS productName, p.category, p.unit, pb.batchLabel
      FROM stock_movements sm
      JOIN products p ON sm.productId = p.id
      LEFT JOIN product_batches pb ON sm.batchId = pb.id
      WHERE 1=1
    `;
    const args = [];

    if (type) {
      sql += " AND sm.movementType = ?";
      args.push(type);
    }
    if (search) {
      sql += " AND p.name LIKE ?";
      args.push(`%${search}%`);
    }
    if (startDate) {
      sql += " AND DATE(sm.occurredAt) >= DATE(?)";
      args.push(startDate);
    }
    if (endDate) {
      sql += " AND DATE(sm.occurredAt) <= DATE(?)";
      args.push(endDate);
    }

    sql += " ORDER BY sm.occurredAt DESC, sm.id DESC";
    const result = await db.execute({ sql, args });

    res.json({ status: "success", data: result.rows });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 4. GET /api/expiry-batches - Pemantauan Kedaluwarsa per Batch
router.get("/expiry-batches", async (req, res) => {
  try {
    const { status, search } = req.query;

    // Ambil pengaturan batas hari mendekati kedaluwarsa (default 7 hari)
    const settingsRes = await db.execute("SELECT nearExpiryDays FROM store_settings LIMIT 1");
    const nearExpiryDays = settingsRes.rows.length > 0 ? Number(settingsRes.rows[0].nearExpiryDays) : 7;

    let sql = `
      SELECT pb.*, p.name AS productName, p.category, p.unit
      FROM product_batches pb
      JOIN products p ON pb.productId = p.id
      WHERE pb.quantity > 0 AND pb.pulledAt IS NULL
    `;
    const args = [];

    if (search) {
      sql += " AND p.name LIKE ?";
      args.push(`%${search}%`);
    }

    sql += " ORDER BY CASE WHEN pb.expiryDate IS NULL OR pb.expiryDate = '' THEN 1 ELSE 0 END, pb.expiryDate ASC";
    const batchesRes = await db.execute({ sql, args });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const summary = { Aman: 0, Mendekati: 0, Kedaluwarsa: 0, "Tanpa Tanggal": 0 };

    const evaluatedBatches = batchesRes.rows.map((batch) => {
      let computedStatus = "Tanpa Tanggal";
      let daysRemaining = null;

      if (batch.expiryDate) {
        const expDate = new Date(batch.expiryDate);
        expDate.setHours(0, 0, 0, 0);
        const diffTime = expDate.getTime() - today.getTime();
        daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (daysRemaining < 0) {
          computedStatus = "Kedaluwarsa";
        } else if (daysRemaining <= nearExpiryDays) {
          computedStatus = "Mendekati";
        } else {
          computedStatus = "Aman";
        }
      }

      summary[computedStatus] += 1;
      return { ...batch, status: computedStatus, daysRemaining };
    });

    const filteredBatches = status
      ? evaluatedBatches.filter((b) => b.status === status)
      : evaluatedBatches;

    res.json({
      status: "success",
      summary,
      data: filteredBatches,
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 5. POST /api/expiry-batches/:batchId/pull - Penarikan Batch Kedaluwarsa
router.post("/expiry-batches/:batchId/pull", async (req, res) => {
  try {
    const { batchId } = req.params;
    const batchRes = await db.execute({
      sql: "SELECT * FROM product_batches WHERE id = ? AND pulledAt IS NULL",
      args: [batchId],
    });

    if (batchRes.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Batch tidak ditemukan atau sudah pernah ditarik",
      });
    }

    const batch = batchRes.rows[0];
    const pulledQty = Number(batch.quantity);

    // Tandai batch sudah ditarik & kosongkan stok batch tersebut
    await db.execute({
      sql: `UPDATE product_batches 
            SET quantity = 0, status = 'Ditarik', pulledAt = CURRENT_TIMESTAMP 
            WHERE id = ?`,
      args: [batchId],
    });

    // Hitung ulang total stok produk
    const endingStock = await syncProductSummary(batch.productId);

    // Catat di riwayat stok sebagai transaksi keluar/penarikan
    await db.execute({
      sql: `INSERT INTO stock_movements (productId, batchId, movementType, quantityDelta, endingStock, note) 
            VALUES (?, ?, 'Keluar', ?, ?, ?)`,
      args: [
        batch.productId,
        batchId,
        -pulledQty,
        endingStock,
        `Penarikan batch kedaluwarsa (${batch.batchLabel || batchId})`,
      ],
    });

    res.json({
      status: "success",
      message: "Batch kedaluwarsa berhasil ditarik dari persediaan",
      data: { batchId: Number(batchId), pulledQuantity: pulledQty, endingStock },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

export default router;