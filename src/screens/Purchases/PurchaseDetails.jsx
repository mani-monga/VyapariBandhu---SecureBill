// src/screens/purchases/PurchaseDetail.jsx
import { View, Text, StyleSheet } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";

export default function PurchaseDetail({ purchaseId }) {
  const purchase = useLiveQuery(
    () => db.purchases.get(purchaseId),
    [purchaseId]
  );

  const products = useLiveQuery(() => db.products.toArray(), []);

  if (!purchase) return null;

  const productMap = {};
  products?.forEach((p) => {
    productMap[p.productId] = p;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Purchase Details</Text>

      <View style={styles.card}>
        <InfoRow label="Purchase ID" value={purchase.purchaseId} />
        <InfoRow label="Supplier" value={purchase.partyName || purchase.partyId} />
        <InfoRow label="Date" value={purchase.date} />
      </View>

      <Text style={styles.sectionTitle}>Items</Text>

      <View style={[styles.tableRow, styles.tableHeader]}>
        <Text style={[styles.cell, styles.flex2]}>Item</Text>
        <Text style={styles.cell}>Qty</Text>
        <Text style={styles.cell}>Rate</Text>
        <Text style={[styles.cell, styles.right]}>Amount</Text>
      </View>

      {!purchase.items?.length && (
        <View style={styles.emptyRow}>
          <Text style={styles.emptyText}>No items added yet</Text>
        </View>
      )}

      {purchase.items?.map((item, idx) => {
        const product = productMap[String(item.productId)];
        const amount = item.qty * item.rate;
        return (
          <View key={`${item.productId}-${idx}`} style={styles.tableRow}>
            <Text style={[styles.cell, styles.flex2]}>
              {product?.name || item.name || "—"}
            </Text>
            <Text style={styles.cell}>{item.qty}</Text>
            <Text style={styles.cell}>₹{item.rate}</Text>
            <Text style={[styles.cell, styles.right]}>₹{amount}</Text>
          </View>
        );
      })}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>₹{purchase.totalAmount ?? 0}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f9fafb",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  card: {
    marginTop: 12,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 8,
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
  emptyRow: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    padding: 12,
  },
  emptyText: {
    fontSize: 12,
    color: "#6b7280",
  },
  totalRow: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 2,
    borderColor: "#111827",
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "700",
  },
});

function InfoRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "—"}</Text>
    </View>
  );
}
