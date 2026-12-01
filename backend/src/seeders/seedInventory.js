export async function seedInventory(client) {
  const categories = [
    'Beras & Tepung',
    'Makanan Instan',
    'Minyak & Gula',
    'Minuman',
    'Bumbu Dapur',
    'Susu & Roti',
  ];

  const categoryIds = {};
  for (const name of categories) {
    const res = await client.query(
      `
        INSERT INTO kategori (nama_kategori)
        VALUES ($1)
        ON CONFLICT (nama_kategori) DO UPDATE SET nama_kategori = EXCLUDED.nama_kategori
        RETURNING id_kategori
      `,
      [name]
    );
    categoryIds[name] = res.rows[0].id_kategori;
  }

  const existingProducts = await client.query('SELECT COUNT(*)::int AS total FROM barang');
  if (existingProducts.rows[0].total > 0) {
    return;
  }

  const today = new Date();
  const addDays = (days) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  const initialProducts = [
    {
      kode: 'BRG-001',
      nama: 'Beras Ramos 5 kg',
      kategori: 'Beras & Tepung',
      satuan: 'karung',
      batches: [
        { qty: 14, sisa: 14, exp: addDays(180), daysAgo: 5, note: 'Stok gudang utama' },
        { qty: 10, sisa: 10, exp: addDays(210), daysAgo: 1, note: 'Restock mingguan' },
      ],
    },
    {
      kode: 'BRG-014',
      nama: 'Garam Dapur 250 g',
      kategori: 'Bumbu Dapur',
      satuan: 'bungkus',
      batches: [{ qty: 25, sisa: 25, exp: null, daysAgo: 10, note: 'Tanpa tanggal kadaluwarsa' }],
    },
    {
      kode: 'BRG-021',
      nama: 'Kecap Manis 520 ml',
      kategori: 'Bumbu Dapur',
      satuan: 'botol',
      batches: [
        { qty: 18, sisa: 18, exp: addDays(7), daysAgo: 14, note: 'Batch promo' },
        { qty: 12, sisa: 12, exp: addDays(120), daysAgo: 2, note: 'Batch baru' },
      ],
    },
    {
      kode: 'BRG-033',
      nama: 'Mi Instan Goreng',
      kategori: 'Makanan Instan',
      satuan: 'bungkus',
      batches: [
        { qty: 40, sisa: 40, exp: addDays(13), daysAgo: 12, note: 'Display rak depan' },
        { qty: 80, sisa: 80, exp: addDays(95), daysAgo: 0, note: 'Restock pagi' },
      ],
    },
    {
      kode: 'BRG-047',
      nama: 'Susu Kental Manis 370 g',
      kategori: 'Susu & Roti',
      satuan: 'kaleng',
      batches: [{ qty: 12, sisa: 12, exp: addDays(-4), daysAgo: 20, note: 'Perlu segera ditarik' }],
    },
    {
      kode: 'BRG-052',
      nama: 'Sosis Siap Makan',
      kategori: 'Makanan Instan',
      satuan: 'bungkus',
      batches: [{ qty: 5, sisa: 5, exp: addDays(-2), daysAgo: 15, note: 'Rak pendingin' }],
    },
    {
      kode: 'BRG-053',
      nama: 'Roti Tawar Kupas',
      kategori: 'Susu & Roti',
      satuan: 'bungkus',
      batches: [{ qty: 10, sisa: 10, exp: addDays(3), daysAgo: 2, note: 'Pengiriman pagi' }],
    },
    {
      kode: 'BRG-060',
      nama: 'Minyak Goreng 2 L',
      kategori: 'Minyak & Gula',
      satuan: 'botol',
      batches: [{ qty: 30, sisa: 24, exp: addDays(150), daysAgo: 3, note: 'Rak tengah' }],
    },
    {
      kode: 'BRG-065',
      nama: 'Gula Pasir 1 kg',
      kategori: 'Minyak & Gula',
      satuan: 'bungkus',
      batches: [{ qty: 40, sisa: 30, exp: addDays(200), daysAgo: 4, note: 'Karung kemasan' }],
    },
    {
      kode: 'BRG-072',
      nama: 'Teh Celup Kotak',
      kategori: 'Minuman',
      satuan: 'pack',
      batches: [{ qty: 22, sisa: 22, exp: addDays(240), daysAgo: 6, note: 'Stok etalase' }],
    },
  ];

  for (const item of initialProducts) {
    const totalStock = item.batches.reduce((sum, b) => sum + b.sisa, 0);
    const productRes = await client.query(
      `
        INSERT INTO barang (id_kategori, kode_barang, nama_barang, satuan, jumlah_stok, is_aktif)
        VALUES ($1, $2, $3, $4, $5, TRUE)
        RETURNING id_barang
      `,
      [categoryIds[item.kategori], item.kode, item.nama, item.satuan, totalStock]
    );
    const productId = productRes.rows[0].id_barang;

    for (const batch of item.batches) {
      const entryDate = new Date(today);
      entryDate.setDate(entryDate.getDate() - batch.daysAgo);

      const batchRes = await client.query(
        `
          INSERT INTO barang_masuk (id_barang, jumlah_masuk, sisa_stok, tanggal_masuk, tanggal_kedaluwarsa, catatan)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id_masuk
        `,
        [productId, batch.qty, batch.sisa, entryDate, batch.exp, batch.note]
      );

      const soldQty = batch.qty - batch.sisa;
      if (soldQty > 0) {
        await client.query(
          `
            INSERT INTO barang_keluar (id_barang, id_masuk, jumlah_keluar, tanggal_keluar, alasan, catatan)
            VALUES ($1, $2, $3, NOW(), 'Terjual', 'Penjualan harian')
          `,
          [productId, batchRes.rows[0].id_masuk, soldQty]
        );
      }
    }
  }
}
