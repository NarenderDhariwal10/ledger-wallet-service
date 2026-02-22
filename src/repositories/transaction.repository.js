export async function findTransactionByKey(client, key) {
  const res = await client.query(
    "SELECT id FROM transactions WHERE idempotency_key=$1",
    [key]
  );
  return res.rows[0];
}

export async function createTransaction(client, type, key) {
  const res = await client.query(
    `INSERT INTO transactions (type, idempotency_key)
     VALUES ($1,$2)
     RETURNING id`,
    [type, key]
  );
  return res.rows[0].id;
}