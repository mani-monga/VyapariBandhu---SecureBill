import { View, Text, StyleSheet, TextInput, Pressable } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { useEffect, useState } from "react";
import { addStockTransaction } from "../../storage/stockTransactions.service";

export default function InventoryDetail({ productId }) {
  const product = useLiveQuery(
    () => db.products.get(productId),
    [productId]
  );

  const transactions = useLiveQuery(
    async () => {
      const rows = await db.stockTransactions
        .where("productId")
        .equals(productId)
        .sortBy("date");
      return rows.reverse().slice(0, 10);
    },
    [productId],
    []
  );

  const [editing, setEditing] = useState(false);
  const [draftPrice, setDraftPrice] = useState("");
  const [draftStock, setDraftStock] = useState("");

  useEffect(() => {
    if (!product) return;
    setDraftPrice(String(product.price ?? ""));
    setDraftStock(String(product.stock ?? ""));
  }, [productId, product?.price, product?.stock]);

  if (!product) return null;

  async function saveEdits() {
    const price = Number(draftPrice);
    const stock = Number(draftStock);
    if (Number.isNaN(price) || Number.isNaN(stock)) return;

    const delta = stock - Number(product.stock || 0);
    await db.products.update(productId, {
      price,
      stock,
    });

    if (delta !== 0) {
      await addStockTransaction({
        productId,
        type: "ADJUSTMENT",
        qty: delta,
        rate: price,
        refId: "MANUAL",
        party: "manual",
        balance: stock,
      });
    }
    setEditing(false);
  }

  return (
    <View style={styles.container}>
      {/* Product Summary */}
      <View style={styles.card}>
        <Text style={styles.title}>{product.name}</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Category</Text>
          <Text style={styles.value}>{product.category || "—"}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Selling Price</Text>
          {editing ? (
            <TextInput
              style={styles.input}
              value={draftPrice}
              keyboardType="numeric"
              onChangeText={setDraftPrice}
            />
          ) : (
            <Text style={styles.value}>₹{product.price}</Text>
          )}
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Current Stock</Text>
          {editing ? (
            <TextInput
              style={styles.input}
              value={draftStock}
              keyboardType="numeric"
              onChangeText={setDraftStock}
            />
          ) : (
            <Text
              style={[
                styles.stockValue,
                product.stock <= 5 && styles.lowStock,
              ]}
            >
              {product.stock}
            </Text>
          )}
        </View>

        <View style={styles.editRow}>
          {editing ? (
            <>
              <Pressable style={styles.saveBtn} onPress={saveEdits}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setEditing(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </>
          ) : (
            <Pressable style={styles.editBtn} onPress={() => setEditing(true)}>
              <Text style={styles.editText}>Edit Stock</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Transactions Section */}
      <Text style={styles.sectionTitle}>Stock Transactions</Text>

      {/* Table Header */}
      <View style={[styles.tableRow, styles.tableHeader]}>
        <Text style={[styles.cell, styles.flex2]}>Date</Text>
        <Text style={styles.cell}>Type</Text>
        <Text style={styles.cell}>Qty</Text>
        <Text style={[styles.cell, styles.right]}>Balance</Text>
      </View>

      {!transactions?.length && (
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.flex2, styles.muted]}>
            No transactions yet
          </Text>
        </View>
      )}

      {transactions?.map((t) => {
        const date = t.date ? t.date.slice(0, 10) : "—";
        const qty = Number(t.qty || 0);
        const qtyStyle = qty >= 0 ? styles.positive : styles.negative;
        return (
          <View key={t.id} style={styles.tableRow}>
            <Text style={[styles.cell, styles.flex2]}>{date}</Text>
            <Text style={styles.cell}>{t.type}</Text>
            <Text style={[styles.cell, qtyStyle]}>
              {qty > 0 ? `+${qty}` : qty}
            </Text>
            <Text style={[styles.cell, styles.right]}>
              {t.balance ?? "—"}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f9fafb",
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
    color: "#111827",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  label: {
    fontSize: 13,
    color: "#6b7280",
  },

  value: {
    fontSize: 13,
    fontWeight: "500",
    color: "#111827",
  },

  stockValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#16a34a",
  },

  lowStock: {
    color: "#dc2626",
  },

  sectionTitle: {
    marginTop: 24,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },

  /* Table */
  tableHeader: {
    backgroundColor: "#f3f4f6",
  },

  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },

  cell: {
    flex: 1,
    fontSize: 13,
    color: "#111827",
  },

  flex2: {
    flex: 2,
  },

  right: {
    textAlign: "right",
  },

  positive: {
    color: "#16a34a",
    fontWeight: "600",
  },

  negative: {
    color: "#dc2626",
    fontWeight: "600",
  },
  muted: {
    color: "#9ca3af",
  },
  input: {
    height: 32,
    minWidth: 80,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
    textAlign: "right",
  },
  editRow: {
    marginTop: 10,
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
  },
  editBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#e5e7eb",
  },
  editText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },
  saveBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#2563eb",
  },
  saveText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  cancelBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#f3f4f6",
  },
  cancelText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },
});
