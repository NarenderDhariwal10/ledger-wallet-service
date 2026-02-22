

// Lock a wallet row to prevent race conditions
export async function lockWallet(client, walletId) {
  await client.query(
    "SELECT id FROM wallets WHERE id = $1 FOR UPDATE",
    [walletId]
  );
}

//Get wallet balance from ledger
export async function getBalance(client, walletId) {
  const res = await client.query(
    `SELECT COALESCE(SUM(amount), 0) AS balance
     FROM ledger_entries
     WHERE wallet_id = $1`,
    [walletId]
  );

  return Number(res.rows[0].balance);
}

//Get system wallet for an asset
export async function getSystemWallet(client, assetTypeId) {
  const res = await client.query(
    `SELECT id
     FROM wallets
     WHERE owner_type = 'SYSTEM'
       AND asset_type_id = $1`,
    [assetTypeId]
  );

  return res.rows[0];
}

//Create a ledger entry (NEW schema)
export async function createLedgerEntry(client, transactionId, walletId, amount) {
  await client.query(
    `INSERT INTO ledger_entries (transaction_id, wallet_id, amount)
     VALUES ($1, $2, $3)`,
    [transactionId, walletId, amount]
  );
}

//Fetch wallet with asset info
export async function getWalletById(client, walletId) {
  const res = await client.query(
    `SELECT id, asset_type_id
     FROM wallets
     WHERE id = $1`,
    [walletId]
  );

  return res.rows[0];
}