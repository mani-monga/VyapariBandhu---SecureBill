import { db } from "./db";

export async function resetInventory() {
  await db.open();
  await db.transaction("rw", db.products, db.stockTransactions, async () => {
    await db.products.clear();
    await db.stockTransactions.clear();
  });
}

export async function resetSales() {
  await db.open();
  await db.transaction(
    "rw",
    db.invoices,
    db.invoiceItems,
    db.stockTransactions,
    async () => {
      await db.invoices.clear();
      await db.invoiceItems.clear();
      await db.stockTransactions.clear();
    }
  );
}

export async function resetPurchases() {
  await db.open();
  await db.transaction("rw", db.purchases, db.stockTransactions, async () => {
    await db.purchases.clear();
    await db.stockTransactions.clear();
  });
}

export async function resetTransactionsAll() {
  await db.open();
  await db.transaction(
    "rw",
    db.invoices,
    db.invoiceItems,
    db.purchases,
    db.expenses,
    db.supplierPayments,
    db.stockTransactions,
    async () => {
      await db.invoices.clear();
      await db.invoiceItems.clear();
      await db.purchases.clear();
      await db.expenses.clear();
      await db.supplierPayments.clear();
      await db.stockTransactions.clear();
    }
  );
}

// Reset data but keep inventory stock/products
export async function resetSoft() {
  await db.open();
  await db.transaction(
    "rw",
    db.invoices,
    db.invoiceItems,
    db.purchases,
    db.expenses,
    db.supplierPayments,
    db.stockTransactions,
    async () => {
      await db.invoices.clear();
      await db.invoiceItems.clear();
      await db.purchases.clear();
      await db.expenses.clear();
      await db.supplierPayments.clear();
      await db.stockTransactions.clear();
    }
  );
}

export async function resetAll() {
  await db.open();
  await db.transaction(
    "rw",
    db.customers,
    db.suppliers,
    db.products,
    db.invoices,
    db.invoiceItems,
    db.purchases,
    db.expenses,
    db.supplierPayments,
    db.stockTransactions,
    async () => {
      await db.customers.clear();
      await db.suppliers.clear();
      await db.products.clear();
      await db.invoices.clear();
      await db.invoiceItems.clear();
      await db.purchases.clear();
      await db.expenses.clear();
      await db.supplierPayments.clear();
      await db.stockTransactions.clear();
    }
  );
}
