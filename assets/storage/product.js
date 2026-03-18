import { db } from "../db/dexie";

export async function getProducts() {
  return db.products
    .orderBy("createdAt")
    .reverse()
    .toArray();
}

export async function addProduct(product) {
  await db.products.add(product);
}

export async function updateProduct(product) {
  await db.products.put(product);
}

export async function deleteProduct(id) {
  await db.products.delete(id);
}
