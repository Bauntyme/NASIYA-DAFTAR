import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

const isLocalDb =
  env.databaseUrl.includes('localhost') || env.databaseUrl.includes('127.0.0.1');

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: isLocalDb ? false : { rejectUnauthorized: false },
  max: 10,
  min: 2,
  idleTimeoutMillis: 60000,
  connectionTimeoutMillis: 8000,
  keepAlive: true,
});

pool.on('error', (err) => {
  console.error('PostgreSQL pool error:', err.message);
});

export async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      email VARCHAR(120) UNIQUE,
      phone VARCHAR(20) UNIQUE NOT NULL,
      shop_name VARCHAR(100) NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(12) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'customer', 'admin')),
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      email_verified BOOLEAN NOT NULL DEFAULT FALSE,
      telegram_chat_id VARCHAR(64),
      telegram_link_code VARCHAR(64) UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
    ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('user', 'customer', 'admin'));

    CREATE TABLE IF NOT EXISTS email_verifications (
      email VARCHAR(120) PRIMARY KEY,
      code_hash TEXT NOT NULL,
      name VARCHAR(80) NOT NULL,
      shop_name VARCHAR(100) NOT NULL DEFAULT '',
      phone VARCHAR(20) NOT NULL,
      role VARCHAR(12) NOT NULL DEFAULT 'user',
      password_hash TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE email_verifications ADD COLUMN IF NOT EXISTS role VARCHAR(12) NOT NULL DEFAULT 'user';

    CREATE TABLE IF NOT EXISTS customers (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      full_name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      note VARCHAR(300) NOT NULL DEFAULT '',
      telegram_chat_id VARCHAR(64),
      telegram_link_code VARCHAR(64) UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (owner_id, phone)
    );

    CREATE INDEX IF NOT EXISTS idx_customers_owner ON customers(owner_id);
    CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

    CREATE TABLE IF NOT EXISTS debts (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      title VARCHAR(150) NOT NULL,
      amount BIGINT NOT NULL CHECK (amount > 0),
      paid_amount BIGINT NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
      due_date TIMESTAMPTZ NOT NULL,
      status VARCHAR(10) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'partial', 'paid')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_debts_owner_customer ON debts(owner_id, customer_id);
    CREATE INDEX IF NOT EXISTS idx_debts_customer ON debts(customer_id);
    CREATE INDEX IF NOT EXISTS idx_customers_owner_created ON customers(owner_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_debts_open_due ON debts(owner_id, due_date) WHERE amount > paid_amount;
    CREATE INDEX IF NOT EXISTS idx_debts_owner_created ON debts(owner_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_users_role_phone ON users(role, phone);

    DELETE FROM email_verifications WHERE expires_at < NOW() - INTERVAL '1 hour';
  `);
}

export async function connectDB() {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is not set in backend/.env');
  }

  await initSchema();
  console.log('PostgreSQL connected');
}
