import { db } from "../db/db";

export async function searchInvoices(query) {
  if (!query) return [];

  const invoices = await db.invoices
    .filter(i =>
      i.number.toLowerCase().includes(query.toLowerCase()) ||
      i.date.includes(query)
    )
    .limit(5)
    .toArray();

  return invoices.map(i => ({
    id: i.id,
    type: "invoice",
    title: i.number,
    subtitle: `₹${i.total}`,
    payload: i,
  }));
}
