import { View, Text, Pressable, StyleSheet } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { useNav } from "../../state/navigationState";
import { theme } from "../../styles/theme";

export default function SupplierList() {
  const { setNav, nav } = useNav();

  const purchases = useLiveQuery(() => db.purchases.toArray(), []);
  const payments = useLiveQuery(() => db.supplierPayments.toArray(), []);
  const suppliersTable = useLiveQuery(() => db.suppliers.toArray(), []);

  const supplierNameById = (suppliersTable || []).reduce((acc, s) => {
    acc[s.supplierId] = s.name;
    return acc;
  }, {});

  const suppliers = (purchases || []).reduce((acc, p) => {
    const key = p.partyId || p.partyName || "Supplier";
    if (!acc[key]) {
      acc[key] = {
        id: key,
        name: supplierNameById[key] || p.partyName || p.partyId || "Supplier",
        total: 0,
        paid: 0,
        count: 0,
        lastDate: p.date || "",
      };
    }
    acc[key].total += Number(p.totalAmount || 0);
    acc[key].count += 1;
    if ((p.date || "") > acc[key].lastDate) acc[key].lastDate = p.date || "";
    return acc;
  }, {});

  (payments || []).forEach((pay) => {
    if (!suppliers[pay.supplierId]) {
      suppliers[pay.supplierId] = {
        id: pay.supplierId,
        name: supplierNameById[pay.supplierId] || pay.supplierId,
        total: 0,
        paid: 0,
        count: 0,
        lastDate: pay.date || "",
      };
    }
    suppliers[pay.supplierId].paid += Number(pay.amount || 0);
  });

  const list = Object.values(suppliers).sort((a, b) =>
    (b.lastDate || "").localeCompare(a.lastDate || "")
  );

  return (
    <View style={styles.list}>
      <Text style={styles.header}>Suppliers</Text>

      {!list.length && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No suppliers yet</Text>
          <Text style={styles.emptySub}>
            Add a purchase to see supplier history.
          </Text>
        </View>
      )}

      {list.map((s) => {
        const selected = nav.selectedId === s.id;
        return (
          <Pressable
            key={s.id}
            style={[styles.row, selected && styles.rowSelected]}
            onPress={() => setNav({ screen: "suppliers", selectedId: s.id })}
          >
            <View style={styles.rowLeft}>
              <Text style={styles.name}>{s.name}</Text>
              <Text style={styles.sub}>
                {s.count} purchases • {s.lastDate || "—"}
              </Text>
            </View>
            <View style={styles.rowRight}>
              {s.paid > s.total ? (
                <>
                  <Text style={[styles.amount, styles.creditAmount]}>
                    ₹{s.paid - s.total}
                  </Text>
                  <Text style={styles.creditLabel}>Credit</Text>
                </>
              ) : (
                <>
                  <Text style={styles.amount}>₹{s.total - s.paid}</Text>
                  <Text style={styles.sub}>Outstanding</Text>
                </>
              )}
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
    color: "#111827",
    marginBottom: 12,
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
  creditAmount: {
    color: "#16a34a",
  },
  creditLabel: {
    fontSize: 12,
    color: "#16a34a",
    fontWeight: "600",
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
