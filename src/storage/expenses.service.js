import { v4 as uuid } from "uuid";
import { db } from "./db";

export async function addExpense(data) {
  return db.expenses.add({
    id: uuid(),
    amount: Number(data.amount || 0),
    category: data.category || "General",
    note: data.note || "",
    date: data.date || new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  });
}
