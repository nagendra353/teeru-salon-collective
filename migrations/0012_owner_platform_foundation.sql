-- Shared owner platform foundation. Reuses businesses, branches and bookings.
-- Do not create separate order, salon, or wallet tables for each role.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sales_transactions (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  branch_id TEXT NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
  booking_id TEXT UNIQUE REFERENCES bookings(id) ON DELETE SET NULL,
  source TEXT NOT NULL CHECK (source IN ('online','offline')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','refunded','voided')),
  customer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  transaction_date TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS sales_transactions_branch_date_idx ON sales_transactions(branch_id, transaction_date, status);
CREATE INDEX IF NOT EXISTS sales_transactions_business_date_idx ON sales_transactions(business_id, transaction_date, status);

CREATE TABLE IF NOT EXISTS owner_ai_wallets (
  business_id TEXT PRIMARY KEY REFERENCES businesses(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS owner_ai_credit_ledger (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  delta INTEGER NOT NULL CHECK (delta <> 0),
  reason TEXT NOT NULL CHECK (reason IN ('admin_allocation','generation_reserved','generation_consumed','generation_refunded','admin_adjustment')),
  reference_id TEXT,
  note TEXT NOT NULL DEFAULT '',
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS owner_ai_credit_ledger_business_idx ON owner_ai_credit_ledger(business_id, created_at);

CREATE TABLE IF NOT EXISTS owner_ai_generation_runs (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  requested_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  credits INTEGER NOT NULL CHECK (credits > 0),
  status TEXT NOT NULL CHECK (status IN ('reserved','succeeded','failed','refunded')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS owner_ai_generation_runs_business_idx ON owner_ai_generation_runs(business_id, created_at);
