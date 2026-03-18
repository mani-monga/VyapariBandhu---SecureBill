import { db } from "./db";

/**
 * Run ONLY once after clearing IndexedDB
 */
export async function seedDB() {
  const productsCount = await db.products.count();
  if (productsCount > 0) {
    return;
  }

  await db.company.add({
    companyId: "c1",
    name: "Maa Durga Trading Company",
    phone: "9876543210",
    address: "Haldwani, Uttarakhand",
    email: "",
    gst: "05AAAAA0000A1Z5",
    paymentTypes: ["cash", "upi", "gpay", "paytm", "bank"],
  });

  /* ---------------- PRODUCTS ---------------- */
  await db.products.bulkAdd([
    {
      productId: "p1",
      name: "Rice",
      category: "Grocery",
      price: 50,
      stock: 100,
    },
    {
      productId: "p2",
      name: "Oil",
      category: "Grocery",
      price: 120,
      stock: 50,
    },
    {
      productId: "p3",
      name: "Soap",
      category: "Personal Care",
      price: 30,
      stock: 200,
    },
  ]);

  /* ---------------- CUSTOMERS ---------------- */
  await db.customers.bulkAdd([
    {
      customerId: "c1",
      name: "Rahul Sharma",
      phone: "9876543210",
    },
    {
      customerId: "c2",
      name: "Amit Verma",
      phone: "9123456789",
    },
  ]);

  /* ---------------- INVOICE ---------------- */
  await db.invoices.add({
    invoiceId: "2026-01-31-001",
    customerId: "c1",
    date: "2026-01-31",
    totalAmount: 310,
    paymentStatus: "Paid",
    paymentType: "cash",
  });

  /* ---------------- INVOICE ITEMS ---------------- */
  await db.invoiceItems.bulkAdd([
    {
      id: "ii1",
      invoiceId: "2026-01-31-001",
      productId: "p1",
      qty: 2,
      description: "555",
      rate: 50,
      amount: 100,
    },
    {
      id: "ii2",
      invoiceId: "2026-01-31-001",
      productId: "p2",
      qty: 1,
      rate: 120,
      amount: 120,
    },
    {
      id: "ii3",
      invoiceId: "2026-01-31-001",
      productId: "p3",
      qty: 3,
      rate: 30,
      amount: 90,
    },
  ]);

  console.log("✅ Database seeded successfully");
}
