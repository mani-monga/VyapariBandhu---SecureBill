import { v4 as uuidv4 } from "uuid";
import { db } from "./db";

export async function addStockTransaction({
  productId,
  type,
  qty,
  rate,
  refId,
  party,
  balance,
}) {
  await db.stockTransactions.add({
    id: uuidv4(),
    productId,
    type, // "PURCHASE" | "SALE" | "ADJUSTMENT"
    qty,
    rate,
    refId,
    party,
    balance,
    date: new Date().toISOString(),
  });
}
