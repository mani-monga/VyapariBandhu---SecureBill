import Dexie from "dexie";

export const db = new Dexie("billing_app");

/**
 * SCHEMA v1
 * ----------
 * Naming convention:
 * - productId
 * - customerId
 * - invoiceId
 * - purchaseId
 */

db.version(1).stores({
  company: "companyId, name, phone, address, email, gst",
  products: "productId, name, category",
  customers: "customerId, name, phone",
  invoices: "invoiceId, customerId, date",
  invoiceItems: "id, invoiceId, productId",
  purchases: "purchaseId, partyId, date",
});

// v2: add stock transaction ledger
db.version(2).stores({
  company: "companyId, name, phone, address, email, gst",
  products: "productId, name, category",
  customers: "customerId, name, phone",
  invoices: "invoiceId, customerId, date",
  invoiceItems: "id, invoiceId, productId",
  purchases: "purchaseId, partyId, date",
  stockTransactions: "id, productId, date, type",
});

// v3: index stockTransactions by refId for cleanup
db.version(3).stores({
  company: "companyId, name, phone, address, email, gst",
  products: "productId, name, category",
  customers: "customerId, name, phone",
  invoices: "invoiceId, customerId, date",
  invoiceItems: "id, invoiceId, productId",
  purchases: "purchaseId, partyId, date",
  stockTransactions: "id, productId, date, type, refId",
});

// v4: suppliers + supplier payments
db.version(4).stores({
  company: "companyId, name, phone, address, email, gst",
  products: "productId, name, category",
  customers: "customerId, name, phone",
  suppliers: "supplierId, name, phone",
  invoices: "invoiceId, customerId, date",
  invoiceItems: "id, invoiceId, productId",
  purchases: "purchaseId, partyId, date",
  supplierPayments: "id, supplierId, date",
  stockTransactions: "id, productId, date, type, refId",
});

// v5: expenses
db.version(5).stores({
  company: "companyId, name, phone, address, email, gst",
  products: "productId, name, category",
  customers: "customerId, name, phone",
  suppliers: "supplierId, name, phone",
  invoices: "invoiceId, customerId, date",
  invoiceItems: "id, invoiceId, productId",
  purchases: "purchaseId, partyId, date",
  supplierPayments: "id, supplierId, date",
  expenses: "id, date, category",
  stockTransactions: "id, productId, date, type, refId",
});
