import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

function needsSsl(connectionString) {
  if (!connectionString) return false;
  const isLocal =
    connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
  return !isLocal || connectionString.includes('sslmode=require');
}

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: needsSsl(env.databaseUrl) ? { rejectUnauthorized: false } : false,
  max: 10,
  min: 2,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 8000,
  keepAlive: true,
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
      role VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      email_verified BOOLEAN NOT NULL DEFAULT FALSE,
      telegram_chat_id VARCHAR(64),
      telegram_link_code VARCHAR(64) UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(120) UNIQUE;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;

    CREATE TABLE IF NOT EXISTS email_verifications (
      email VARCHAR(120) PRIMARY KEY,
      code_hash TEXT NOT NULL,
      name VARCHAR(80) NOT NULL,
      shop_name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      password_hash TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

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
  `);
}

export async function connectDB() {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is not set in backend/.env');
  }

  await pool.query('SELECT 1');
  await initSchema();
  console.log('PostgreSQL connected');
}
