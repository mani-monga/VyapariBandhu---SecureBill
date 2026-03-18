import { db } from "../db/db";

export async function searchProducts(query) {
  if (!query) return [];

  const q = query.toLowerCase();

  const products = await db.products
    .filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    )
    .limit(5)
    .toArray();

  return products.map(p => ({
    id: p.id,
    type: "product",
    title: p.name,
    subtitle: p.category,
    payload: p,
  }));
}
