import { v4 as uuidv4 } from "uuid";
import { db } from "./db";
import { addStockTransaction } from "./stockTransactions.service";

/* INVOICE NUMBER */
function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function generateInvoiceId() {
  const prefix = today();

  const list = await db.invoices
    .where("invoiceId")
    .startsWith(prefix)
    .toArray();

  if (!list.length) return `${prefix}-001`;

  const last = list
    .map(i => i.invoiceId)
    .sort()
    .pop();

  const next = String(
    Number(last.split("-").pop()) + 1
  ).padStart(3, "0");

  return `${prefix}-${next}`;
}

/* CREATE INVOICE */
export async function createInvoice(data) {
  const invoiceId = await generateInvoiceId();

  // 1️⃣ Save invoice snapshot
  await db.invoices.add({
    invoiceId,
    customerId: data.customerId,
    date: data.date || today(),
    createdAt: new Date().toISOString(),
    items: data.items, // snapshot
    totalAmount: data.totalAmount,
    paymentStatus: data.paymentStatus,
    paymentType: data.paymentType,
    paymentReceived: data.paymentReceived || 0,
    balance: data.balance || 0,
    isDeleted: false,
  });

  // 1️⃣b Save invoice items (for details view)
  if (data.items?.length) {
    const rows = data.items.map((item) => ({
      id: uuidv4(),
      invoiceId,
      productId: item.productId,
      qty: Number(item.qty),
      rate: Number(item.rate),
      amount: Number(item.qty) * Number(item.rate),
      description: item.description || "",
    }));
    await db.invoiceItems.bulkAdd(rows);
  }

  // 2️⃣ Reduce stock
  for (const item of data.items || []) {
    const product = await db.products.get(item.productId);
    if (!product) continue;

    const newBalance = product.stock - item.qty;
    await db.products.update(item.productId, {
      stock: newBalance,
    });

    await addStockTransaction({
      productId: item.productId,
      type: "SALE",
      qty: -Number(item.qty),
      rate: Number(item.rate ?? product.price ?? 0),
      refId: invoiceId,
      party: data.customerId,
      balance: newBalance,
    });
  }

  return invoiceId;
}

/* DELETE (archive) INVOICE */
export async function deleteInvoice(invoiceId) {
  const invoice = await db.invoices.get(invoiceId);
  if (!invoice) return;

  const items = await db.invoiceItems
    .where("invoiceId")
    .equals(invoiceId)
    .toArray();

  // Reverse stock
  for (const item of items) {
    const product = await db.products.get(item.productId);
    if (!product) continue;
    await db.products.update(item.productId, {
      stock: product.stock + item.qty,
    });
  }

  // Remove related stock transactions
  const txns = await db.stockTransactions
    .where("refId")
    .equals(invoiceId)
    .toArray();
  const ids = txns.map((t) => t.id);
  if (ids.length) {
    await db.stockTransactions.bulkDelete(ids);
  }

  // Soft delete invoice (archive)
  await db.invoices.update(invoiceId, {
    isDeleted: true,
    deletedAt: new Date().toISOString(),
  });
}
