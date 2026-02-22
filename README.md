# Internal Wallet Service

A ledger-based wallet service built for high-traffic applications such as gaming
platforms or loyalty reward systems. The system guarantees correctness,
idempotency, and safety under concurrent access.

---

## Architecture

The service follows a **ledger-based accounting model**.

- Wallet balances are **not stored directly**
- Balances are derived from immutable ledger entries
- Every transaction produces **double-entry records**
  - Debit from one wallet
  - Credit to another wallet

This ensures auditability and correctness.

---

## Tech Stack

- Node.js (Express)
- PostgreSQL
- Docker & Docker Compose

PostgreSQL is used for its strong ACID guarantees and row-level locking support.

---

## Core Concepts

### Ledger-Based Accounting
All balance changes are recorded as ledger entries. Balances are computed using:
 ->SUM(ledger_entries.amount)


---

### Idempotency
All mutating APIs require an `Idempotency-Key` header.

- Stored in the `transactions` table
- Prevents duplicate credits/debits on retries

---

### Concurrency Handling
- Wallet rows are locked using `SELECT ... FOR UPDATE`
- All operations occur inside a single DB transaction
- Prevents race conditions and negative balances

---

### Deadlock Avoidance
When multiple wallets are involved:
- Wallets are locked in deterministic order (sorted by wallet ID)
- Prevents circular wait conditions under high load

---

## Supported Flows

1. Wallet Top-up
2. Bonus / Incentive
3. Spend

All flows are atomic and ledger-driven.

---

## Running the Project

```bash
docker compose up --build


## API Endpoints
🔹 Get Wallet Balance
  GET /api/wallets/:walletId/balance
🔹 Spend from Wallet
  POST /api/wallets/spend
  Headers Idempotency-Key: spend-123
  Body {
  "walletId": "01f58c58-d8ad-44b9-acdd-fecead0052e4",
  "amount": 30
   }