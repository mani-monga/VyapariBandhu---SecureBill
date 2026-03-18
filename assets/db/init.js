import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabase("billing.db");

export function initDB() {
  db.transaction(tx => {
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        category TEXT,
        rate REAL,
        stock INTEGER
      );
    `);
  });
}
