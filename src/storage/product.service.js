import { db } from "./db";
import { v4 as uuid } from "uuid";

/* ADD PRODUCT */
export async function addProduct(data) {
  return db.products.add({
    id: uuid(),
    name: data.name,
    category: data.category,
    price: Number(data.price),
    stock: Number(data.stock || 0),
    createdAt: new Date().toISOString(),
  });
}

/* UPDATE PRODUCT */
export async function updateProduct(id, updates) {
  return db.products.update(id, updates);
}

/* DELETE PRODUCT */
export async function deleteProduct(id) {
  return db.products.delete(id);
}

/* ADJUST STOCK */
export async function adjustProductStock(id, qty) {
  const product = await db.products.get(id);
  if (!product) return;

  return db.products.update(id, {
    stock: Number(product.stock) + Number(qty),
  });
}
