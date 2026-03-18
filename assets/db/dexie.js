import Dexie from "dexie";

export const db = new Dexie("billing-db");

db.version(1).stores({
  products: "id, name, category, rate, stock, createdAt",
});
