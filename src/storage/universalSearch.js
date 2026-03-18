import { db } from "./db";

export async function universalSearch(query) {
    if (!query) return [];

    const q = query.toLowerCase();

    const products = await db.products
        .filter(
            p =>
                p.name.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q)
        )
        .toArray();

    const customers = await db.customers
        .filter(
            c =>
                c.name.toLowerCase().includes(q) ||
                c.phone.includes(q)
        )
        .toArray();

    const invoices = await db.invoices
        .filter(i => i.invoiceId.toLowerCase().includes(q))
        .toArray();
    
    const suppliers = await db.suppliers
        .filter(s =>
            s.name.toLowerCase().includes(q) ||
            (s.phone || "").includes(q)
        )
        .toArray();

    return [
        ...products.map(p => ({
            id: p.productId,
            type: "Product",
            label: p.name,
            sub: p.category,
            icon: "inventory-2",
        })),
        ...customers.map(c => ({
            id: c.customerId,
            type: "Customer",
            label: c.name,
            sub: c.phone,
            icon: "person",
        })),
        ...invoices.map(i => ({
            id: i.invoiceId,
            type: "Invoice",
            label: i.number,
            sub: i.date,
            icon: "receipt-long",
        })),
        ...suppliers.map(s => ({
            id: s.supplierId,
            type: "Supplier",
            label: s.name,
            sub: s.phone,
            icon: "store",
        })),
    ];

}
