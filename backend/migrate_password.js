const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function migrate() {
  try {
    await db.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT NULL');
    console.log('✅ password_hash column added');

    const hash = await bcrypt.hash('admin123', 10);
    await db.query(
      `INSERT INTO users (id, name, email, role, is_verified, password_hash)
       VALUES ($1, $2, $3, 'admin', true, $4)
       ON CONFLICT (email) DO UPDATE SET
         password_hash = COALESCE(users.password_hash, EXCLUDED.password_hash),
         role = 'admin'`,
      ['admin_master_001', 'Platform Admin', 'admin@theplatform.studio', hash]
    );
    console.log('✅ Default admin upserted → admin@theplatform.studio / admin123');
    process.exit(0);
  } catch (e) {
    console.error('Migration error:', e.message);
    process.exit(1);
  }
}
migrate();
