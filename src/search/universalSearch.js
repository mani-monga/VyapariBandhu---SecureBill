import { searchProducts } from "./searchProducts";
import { searchCustomers } from "./searchCustomers";
import { searchInvoices } from "./searchInvoices";

export async function universalSearch(query) {
  if (!query || query.length < 2) return [];

  const [products, customers, invoices] = await Promise.all([
    searchProducts(query),
    searchCustomers(query),
    searchInvoices(query),
  ]);

  return [
    ...products,
    ...customers,
    ...invoices,
  ];
}
