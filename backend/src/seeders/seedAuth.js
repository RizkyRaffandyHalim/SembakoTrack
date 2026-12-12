import bcrypt from 'bcryptjs';

export async function seedAuth(client) {
  const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD;
  if (!defaultPassword || defaultPassword.length < 12) {
    throw new Error('DEFAULT_ADMIN_PASSWORD wajib diatur dengan minimal 12 karakter sebelum seeding.');
  }

  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  await client.query(
    `
      INSERT INTO users (username, password_hash, owner_name, role_label, initials)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (username) DO UPDATE SET
        owner_name = EXCLUDED.owner_name,
        role_label = EXCLUDED.role_label,
        initials = EXCLUDED.initials,
        updated_at = NOW();
    `,
    ['affan.sembako', passwordHash, 'Bapak Affan', 'Pemilik Toko', 'BA']
  );

  await client.query(
    `
      INSERT INTO users (username, password_hash, owner_name, role_label, initials)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (username) DO UPDATE SET
        owner_name = EXCLUDED.owner_name,
        role_label = EXCLUDED.role_label,
        initials = EXCLUDED.initials,
        updated_at = NOW();
    `,
    ['ibrahim.faris', passwordHash, 'Bapak Affan', 'Pemilik Toko', 'BA']
  );

  await client.query(
    `
      INSERT INTO settings (
        app_name,
        store_name,
        owner_name,
        address,
        near_expiry_days,
        show_dashboard_warning,
        mark_no_expiry_items,
        pick_nearest_batch_first,
        notify_in_app,
        username
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (username) DO UPDATE SET
        app_name = EXCLUDED.app_name,
        store_name = EXCLUDED.store_name,
        owner_name = EXCLUDED.owner_name,
        updated_at = NOW();
    `,
    [
      'SembakoTrack',
      'Toko Bapak Affan',
      'Bapak Affan',
      'Jl. Pasar Minggu No. 18, Jakarta Selatan',
      30,
      true,
      true,
      true,
      true,
      'affan.sembako',
    ]
  );
}
