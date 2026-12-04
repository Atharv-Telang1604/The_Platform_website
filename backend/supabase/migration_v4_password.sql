-- Migration: Add password_hash column to users for admin login
-- Run this in Supabase SQL Editor

ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT NULL;

-- Index for fast admin lookups
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Seed a default admin if none exists (password: admin123)
-- bcrypt hash of 'admin123' with 10 rounds
INSERT INTO users (id, name, email, role, is_verified, password_hash)
VALUES (
  'admin_master_001',
  'Platform Admin',
  'admin@theplatform.studio',
  'admin',
  true,
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
)
ON CONFLICT (id) DO UPDATE SET
  password_hash = COALESCE(users.password_hash, EXCLUDED.password_hash),
  role = 'admin';
