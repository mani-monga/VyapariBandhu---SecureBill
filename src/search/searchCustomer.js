import { db } from "../db/db";

export async function searchCustomers(query) {
  if (!query) return [];

  const q = query.toLowerCase();

  const customers = await db.customers
    .filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(query)
    )
    .limit(5)
    .toArray();

  return customers.map(c => ({
    id: c.id,
    type: "customer",
    title: c.name,
    subtitle: c.phone,
    payload: c,
  }));
}
