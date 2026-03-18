import { View, Text, Pressable, StyleSheet } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { useNav } from "../../state/navigationState";
import { theme } from "../../styles/theme";

export default function InventoryList() {
  const { setNav, nav } = useNav();

  const products = useLiveQuery(
    () => db.products.toArray(),
    [],
    []
  );

  if (!products) return null;

  const getStatus = stock => {
    if (stock === 0) return { label: "Out of Stock", style: styles.out };
    if (stock < 100) return { label: "Low Stock", style: styles.low };
    return { label: "In Stock", style: styles.in };
  };

  return (
    <View style={styles.list}>
      <Text style={styles.header}>Inventory</Text>

      {products.map(p => {
        const status = getStatus(p.stock);
        const selected = p.productId === nav.selectedId;

        return (
          <Pressable
            key={p.productId}
            onPress={() =>
              setNav({ screen: "inventory", selectedId: p.productId })
            }
            style={({ pressed }) => [
              styles.row,
              status.style,
              selected && styles.selected,
            ]}
          >
            <View>
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.sub}>Stock: {p.stock}</Text>
            </View>

            <View style={[styles.badge, status.style]}>
              <Text style={styles.badgeText}>{status.label}</Text>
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
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRightWidth: 1,
    borderColor: "#e5e7eb",
  },

  header: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#111827",
  },

  row: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderLeftWidth: 4,
  },

  selected: {
    backgroundColor: theme.colors.bg,
    boxShadow: `0 0 10px 0 rgba(0, 0, 0, 0.1)`,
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

  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.colors.primary,
  },

  in: {
    borderLeftColor: theme.colors.success,
  },

  low: {
    borderLeftColor: theme.colors.warning,
  },

  out: {
    borderLeftColor: theme.colors.danger,
  },
});
