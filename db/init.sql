-- Enable UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL
);

-- ASSET TYPES
CREATE TABLE IF NOT EXISTS asset_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL
);

-- WALLETS
CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_type TEXT NOT NULL CHECK (owner_type IN ('USER', 'SYSTEM')),
  owner_id UUID,
  asset_type_id UUID REFERENCES asset_types(id),
  UNIQUE(owner_type, owner_id, asset_type_id)
);

-- TRANSACTIONS
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL CHECK (type IN ('TOPUP','BONUS','SPEND')),
  idempotency_key TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- LEDGER
CREATE TABLE IF NOT EXISTS ledger_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id UUID REFERENCES transactions(id),
  wallet_id UUID REFERENCES wallets(id),
  amount INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- SEED DATA
INSERT INTO asset_types (name)
VALUES ('Gold Coins')
ON CONFLICT DO NOTHING;

INSERT INTO users (name)
VALUES ('User A'), ('User B')
ON CONFLICT DO NOTHING;

-- SYSTEM wallet
INSERT INTO wallets (owner_type, owner_id, asset_type_id)
SELECT 'SYSTEM', NULL, a.id
FROM asset_types a
WHERE a.name = 'Gold Coins'
ON CONFLICT DO NOTHING;

-- USER wallets
INSERT INTO wallets (owner_type, owner_id, asset_type_id)
SELECT 'USER', u.id, a.id
FROM users u
JOIN asset_types a ON a.name = 'Gold Coins'
ON CONFLICT DO NOTHING;

-- Initial balance for User A
INSERT INTO transactions (type, idempotency_key)
VALUES ('BONUS', 'seed-user-a')
ON CONFLICT DO NOTHING;

INSERT INTO ledger_entries (transaction_id, wallet_id, amount)
SELECT t.id, w.id, 100
FROM transactions t
JOIN wallets w ON w.owner_type = 'USER'
JOIN users u ON w.owner_id = u.id
WHERE t.idempotency_key = 'seed-user-a'
AND u.name = 'User A';