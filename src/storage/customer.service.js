import { db } from "./db";
import { v4 as uuid } from "uuid";

export async function addCustomer(data) {
  return db.customers.add({
    customerId: uuid(),
    name: data.name,
    phone: data.phone,
    address: data.address || "",
    createdAt: new Date().toISOString(),
  });
}

export async function updateCustomer(id, updates) {
  return db.customers.update(id, updates);
}

export async function deleteCustomer(id) {
  return db.customers.delete(id);
}
