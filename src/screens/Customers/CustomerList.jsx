// src/screens/customers/CustomersList.jsx
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useNav } from "../../state/navigationState";
import { db } from "../../storage/db";
import { useLiveQuery } from "dexie-react-hooks";
import { theme } from "../../styles/theme";

export default function CustomersList() {
  const { setNav, nav } = useNav();

  const customers = useLiveQuery(
    () => db.customers.toArray(),
    [],
    []
  );
  const invoices = useLiveQuery(
    () => db.invoices.toArray(),
    [],
    []
  );

  const pendingByCustomer = (invoices || [])
    .filter((i) => !i.isDeleted && i.paymentStatus !== "Paid")
    .reduce((acc, i) => {
      const key = i.customerId;
      acc[key] = (acc[key] || 0) + Number(i.totalAmount || 0);
      return acc;
    }, {});

  if (!customers) return null;

  return (
    <View style={styles.list}>
      <Text style={styles.header}>Customers</Text>

      {customers.map(c => (
        <Pressable
          key={c.customerId}
          onPress={() =>
            setNav({ screen: "customers", selectedId: c.customerId })
          }
          style={[
            styles.row,
            c.customerId === nav.selectedId && styles.rowSelected,
          ]}
        >
          <View style={styles.rowLeft}>
            <Text style={styles.name}>{c.name}</Text>
            <Text style={styles.sub}>{c.phone || "—"}</Text>
          </View>
          <View style={styles.rowRight}>
            <Text style={styles.pendingLabel}>Pending</Text>
            <Text style={styles.pendingValue}>
              ₹{pendingByCustomer[c.customerId] || 0}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: 320,
    borderRightWidth: 1,
    borderColor: "#e5e7eb",
    padding: 12,
    backgroundColor: "#fff",
  },

  header: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },

  row: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: "#f9fafb",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  rowSelected: {
    backgroundColor: "#eef2ff",
    boxShadow: `0 0 4px 0 rgba(0, 0, 0, 0.3)`,
  },

  name: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  sub: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
  rowLeft: {
    flex: 1,
  },
  rowRight: {
    alignItems: "flex-end",
  },
  pendingLabel: {
    fontSize: 10,
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  pendingValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
});
