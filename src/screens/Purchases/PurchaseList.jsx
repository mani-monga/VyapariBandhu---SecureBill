// src/screens/purchases/PurchasesList.jsx
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useNav } from "../../state/navigationState";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { theme } from "../../styles/theme";

export default function PurchasesList() {
  const { setNav, nav } = useNav();
  const purchases = useLiveQuery(() => db.purchases.toArray(), []);

  return (
    <View style={styles.list}>
      <Text style={styles.header}>Purchases</Text>

      {!purchases?.length && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No purchases yet</Text>
          <Text style={styles.emptySub}>
            Create a purchase to track inbound stock.
          </Text>
        </View>
      )}

      {purchases?.map((p) => {
        const selected = p.purchaseId === nav.selectedId;
        return (
          <Pressable
            key={p.purchaseId}
            style={[styles.row, selected && styles.rowSelected]}
            onPress={() =>
              setNav({ screen: "purchases", selectedId: p.purchaseId })
            }
          >
            <View style={styles.rowLeft}>
              <Text style={styles.name}>{p.partyName || p.partyId || "Supplier"}</Text>
              <Text style={styles.sub}>
                {p.purchaseId} • {p.date || "—"}
              </Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.amount}>₹{p.totalAmount ?? 0}</Text>
              <Text style={styles.items}>
                {p.items?.length ? `${p.items.length} items` : "No items"}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: 320,
    borderRightWidth: 1,
    borderColor: "#e5e7eb",
    padding: 12,
    backgroundColor: "#f9fafb",
  },
  header: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#111827",
  },
  row: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#fff",
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  rowSelected: {
    backgroundColor: theme.colors.bg,
    boxShadow: `0 0 6px 0 rgba(0, 0, 0, 0.15)`,
  },
  rowLeft: {
    flex: 1,
    gap: 4,
  },
  rowRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  sub: {
    fontSize: 12,
    color: "#6b7280",
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  items: {
    fontSize: 11,
    color: "#6b7280",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 12,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  emptySub: {
    marginTop: 4,
    fontSize: 12,
    color: "#6b7280",
  },
});
