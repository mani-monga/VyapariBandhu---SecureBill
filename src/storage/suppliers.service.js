import { v4 as uuid } from "uuid";
import { db } from "./db";

export async function addSupplier(data) {
  return db.suppliers.add({
    supplierId: uuid(),
    name: data.name,
    phone: data.phone || "",
    address: data.address || "",
    createdAt: new Date().toISOString(),
  });
}

export async function addSupplierPayment(data) {
  return db.supplierPayments.add({
    id: uuid(),
    supplierId: data.supplierId,
    amount: Number(data.amount || 0),
    date: data.date || new Date().toISOString().slice(0, 10),
    paymentType: data.paymentType || "cash",
    note: data.note || "",
    createdAt: new Date().toISOString(),
  });
}
