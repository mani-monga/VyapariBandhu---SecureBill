import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { useNav } from "../state/navigationState";

function getMod() {
  const isMac =
    Platform.OS === "macos" ||
    Platform.OS === "ios" ||
    (Platform.OS === "web" &&
      typeof navigator !== "undefined" &&
      /Mac/.test(navigator.platform));
  return isMac ? "Cmd" : "Ctrl";
}

export default function Sidebar() {
  const { nav, setNav } = useNav();
  const mod = getMod();
  const MENU = [
    { key: "dashboard", label: "Dashboard", shortcut: `${mod}+1` },
    { key: "inventory", label: "Inventory", shortcut: `${mod}+2` },
    { key: "customers", label: "Customers", shortcut: `${mod}+3` },
    { key: "suppliers", label: "Suppliers", shortcut: `${mod}+4` },
    { key: "purchases", label: "Purchases", shortcut: `${mod}+5` },
    { key: "invoices", label: "Sales", shortcut: `${mod}+6` },
    { key: "daybook", label: "Daybook", shortcut: "" },
    { key: "settings", label: "Settings", shortcut: "" },
  ];

  return (
    <View style={styles.sidebar}>
      {MENU.map(item => {
        const active = nav.screen === item.key;

        return (
          <Pressable
            key={item.key}
            onPress={() =>
              setNav({ screen: item.key, selectedId: null })
            }
            style={[
              styles.item,
              active && styles.activeItem,
            ]}
          >
            <View style={styles.itemRow}>
              <Text
                style={[
                  styles.text,
                  active && styles.activeText,
                ]}
              >
                {item.label}
              </Text>
              {!!item.shortcut && (
                <Text style={styles.shortcut}>{item.shortcut}</Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 220,
    borderRightWidth: 1,
    borderColor: "#e5e7eb",
  },
  item: {
    padding: 14,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  activeItem: {
    backgroundColor: "#eef2ff",
  },
  text: {
    fontSize: 16,
  },
  activeText: {
    fontWeight: "bold",
  },
  shortcut: {
    fontSize: 11,
    color: "#9ca3af",
  },
});
