import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { db, initDatabase } from "./db.js";
import stockRoutes from "./routes/stockRoutes.js";
import generalRoutes from "./routes/generalRoutes.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api", stockRoutes);
app.use("/api", generalRoutes);

// Cek status server
app.get("/", (req, res) => {
  res.json({ status: "OK", message: "API SembakoTrack aktif" });
});

// 1. GET /api/products - Ambil semua barang (mendukung pencarian & filter kategori)
app.get("/api/products", async (req, res) => {
  try {
    const { search, category, status } = req.query;
    let sql = "SELECT * FROM products WHERE 1=1";
    const args = [];

    if (search) {
      sql += " AND name LIKE ?";
      args.push(`%${search}%`);
    }
    if (category) {
      sql += " AND category = ?";
      args.push(category);
    }
    if (status) {
      sql += " AND status = ?";
      args.push(status);
    }

    sql += " ORDER BY id DESC";
    const result = await db.execute({ sql, args });
    res.json({ status: "success", data: result.rows });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 2. GET /api/products/:id - Ambil detail 1 barang + daftar batch + riwayat stoknya
app.get("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const productRes = await db.execute({
      sql: "SELECT * FROM products WHERE id = ?",
      args: [id],
    });

    if (productRes.rows.length === 0) {
      return res.status(404).json({ status: "error", message: "Barang tidak ditemukan" });
    }

    const batchesRes = await db.execute({
      sql: "SELECT * FROM product_batches WHERE productId = ? ORDER BY expiryDate ASC",
      args: [id],
    });

    const movementsRes = await db.execute({
      sql: "SELECT * FROM stock_movements WHERE productId = ? ORDER BY occurredAt DESC",
      args: [id],
    });

    res.json({
      status: "success",
      data: {
        ...productRes.rows[0],
        batches: batchesRes.rows,
        movements: movementsRes.rows,
      },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 3. POST /api/products - Tambah barang baru
app.post("/api/products", async (req, res) => {
  try {
    const { name, category, unit, currentStock, nearestExpiryDate } = req.body;

    if (!name || !category || !unit) {
      return res.status(400).json({
        status: "error",
        message: "Nama barang, kategori, dan satuan wajib diisi",
      });
    }

    const stock = Number(currentStock) || 0;
    const result = await db.execute({
      sql: `INSERT INTO products (name, category, unit, currentStock, nearestExpiryDate) 
            VALUES (?, ?, ?, ?, ?)`,
      args: [name, category, unit, stock, nearestExpiryDate || null],
    });

    const newProductId = Number(result.lastInsertRowid);

    // Jika langsung diisi stok awal > 0, buatkan batch awal otomatis
    if (stock > 0) {
      const today = new Date().toISOString().split("T")[0];
      await db.execute({
        sql: `INSERT INTO product_batches (productId, batchLabel, entryDate, quantity, expiryDate) 
              VALUES (?, ?, ?, ?, ?)`,
        args: [newProductId, "BATCH-AWAL", today, stock, nearestExpiryDate || null],
      });
    }

    res.status(201).json({
      status: "success",
      message: "Produk berhasil ditambahkan",
      data: { id: newProductId, name, category, unit, currentStock: stock },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 4. PUT /api/products/:id - Ubah data barang
app.put("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, unit, nearestExpiryDate, status } = req.body;

    const check = await db.execute({ sql: "SELECT * FROM products WHERE id = ?", args: [id] });
    if (check.rows.length === 0) {
      return res.status(404).json({ status: "error", message: "Barang tidak ditemukan" });
    }

    const existing = check.rows[0];
    await db.execute({
      sql: `UPDATE products 
            SET name = ?, category = ?, unit = ?, nearestExpiryDate = ?, status = ?, updatedAt = CURRENT_TIMESTAMP 
            WHERE id = ?`,
      args: [
        name || existing.name,
        category || existing.category,
        unit || existing.unit,
        nearestExpiryDate !== undefined ? nearestExpiryDate : existing.nearestExpiryDate,
        status || existing.status,
        id,
      ],
    });

    res.json({ status: "success", message: "Produk berhasil diperbarui" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 5. DELETE /api/products/:id - Hapus barang
app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute({ sql: "DELETE FROM product_batches WHERE productId = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM stock_movements WHERE productId = ?", args: [id] });
    const result = await db.execute({ sql: "DELETE FROM products WHERE id = ?", args: [id] });

    if (result.rowsAffected === 0) {
      return res.status(404).json({ status: "error", message: "Barang tidak ditemukan" });
    }

    res.json({ status: "success", message: "Produk berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

const PORT = process.env.PORT || 5000;

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  });
});