import { db } from "./db";
import { addStockTransaction } from "./stockTransactions.service";

export async function createPurchase(data) {
  const amount = Number.isFinite(Number(data.totalAmount))
    ? Number(data.totalAmount)
    : 0;

  await db.purchases.add({
    purchaseId: data.purchaseId,
    partyId: data.partyId,
    partyName: data.partyName,
    date: data.date,
    createdAt: new Date().toISOString(),
    items: data.items || [],
    totalAmount: amount,
    paymentStatus: data.paymentStatus || "Unpaid",
    paymentType: data.paymentType || "Unpaid",
    paymentPaid: Number(data.paymentPaid || 0),
    balance: Number(data.balance || 0),
  });

  // Increase stock
  for (const item of data.items || []) {
    const product = await db.products.get(item.productId);
    if (!product) continue;

    const newBalance = product.stock + item.qty;
    await db.products.update(item.productId, {
      stock: newBalance,
    });

    await addStockTransaction({
      productId: item.productId,
      type: "PURCHASE",
      qty: Number(item.qty),
      rate: Number(item.rate ?? product.price ?? 0),
      refId: data.purchaseId,
      party: data.partyName || data.partyId,
      balance: newBalance,
    });
  }
}
