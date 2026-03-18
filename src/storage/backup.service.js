import { db } from "./db";

const TABLES = [
  { key: "company", table: () => db.company },
  { key: "products", table: () => db.products },
  { key: "customers", table: () => db.customers },
  { key: "suppliers", table: () => db.suppliers },
  { key: "invoices", table: () => db.invoices },
  { key: "invoiceItems", table: () => db.invoiceItems },
  { key: "purchases", table: () => db.purchases },
  { key: "supplierPayments", table: () => db.supplierPayments },
  { key: "expenses", table: () => db.expenses },
  { key: "stockTransactions", table: () => db.stockTransactions },
];

export async function gatherTallyBackup() {
  await db.open();
  const payload = {};

  await Promise.all(
    TABLES.map(async ({ key, table }) => {
      const tbl = table();
      if (!tbl) {
        payload[key] = [];
        return;
      }
      payload[key] = await tbl.toArray();
    })
  );

  return {
    metadata: {
      createdAt: new Date().toISOString(),
      version: db.verno,
      source: "securebill",
      type: "tally-backup",
    },
    payload,
  };
}

function ensureArray(value) {
  if (Array.isArray(value)) return value;
  return [];
}

export async function restoreTallyBackup(data, { clearExisting = true } = {}) {
  if (!data?.payload) {
    throw new Error("Invalid backup payload");
  }

  await db.open();

  await db.transaction(
    "rw",
    ...TABLES.map(({ table }) => table()).filter(Boolean),
    async () => {
      if (clearExisting) {
        await Promise.all(
          TABLES.map(({ table }) => {
            const tbl = table();
            if (!tbl) return null;
            return tbl.clear();
          })
        );
      }

      for (const { key, table } of TABLES) {
        const tbl = table();
        if (!tbl) continue;
        const entries = ensureArray(data.payload[key]);
        if (entries.length) {
          await tbl.bulkPut(entries);
        }
      }
    }
  );
}
