import { pool } from "../config/db.js"; 
import * as repo from "../repositories/wallet.repository.js"; 
import * as txRepo from "../repositories/transaction.repository.js"; 
import { ApiError } from "../utils/ApiError.js";

export async function spend(userWalletId, amount, idempotencyKey) {
  if (!idempotencyKey) {
    throw new ApiError(400, "Idempotency-Key header is required");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await txRepo.findTransactionByKey(client, idempotencyKey);
    if (existing) {
      await client.query("COMMIT");
      return { status: "DUPLICATE" };
    }

    const txId = await txRepo.createTransaction(
      client,
      "SPEND",
      idempotencyKey
    );

    const userWallet = await repo.getWalletById(client, userWalletId);
    if (!userWallet) {
      throw new ApiError(404, "Wallet not found");
    }

    const systemWallet = await repo.getSystemWallet(
      client,
      userWallet.asset_type_id
    );

    const locks = [userWallet.id, systemWallet.id].sort();
    await repo.lockWallet(client, locks[0]);
    await repo.lockWallet(client, locks[1]);

    const balance = await repo.getBalance(client, userWallet.id);
    if (balance < amount) {
      throw new ApiError(409, "Insufficient balance");
    }

    await repo.createLedgerEntry(client, txId, userWallet.id, -amount);
    await repo.createLedgerEntry(client, txId, systemWallet.id, amount);

    await client.query("COMMIT");
    return { success: true, balance: balance - amount };
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

export async function getBalance(walletId) {
  const client = await pool.connect();
  try {
    const balance = await repo.getBalance(client, walletId);
    return { balance };
  } finally {
    client.release();
  }
}