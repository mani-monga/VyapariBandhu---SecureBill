import { View, StyleSheet, Pressable, Text } from "react-native";
import { useState } from "react";
import CompanyProfile from "./CompanyProfile";
import PaymentsSettings from "./PaymentsSettings";
import DataSettings from "./DataSettings";

export default function Settings() {
  const [tab, setTab] = useState("company");

  return (
    <View style={styles.container}>
      <View style={styles.sidebar}>
        <Text style={styles.title}>Settings</Text>
        <Pressable
          style={[styles.item, tab === "company" && styles.itemActive]}
          onPress={() => setTab("company")}
        >
          <Text style={[styles.itemText, tab === "company" && styles.itemTextActive]}>
            Company
          </Text>
        </Pressable>
        <Pressable
          style={[styles.item, tab === "payments" && styles.itemActive]}
          onPress={() => setTab("payments")}
        >
          <Text style={[styles.itemText, tab === "payments" && styles.itemTextActive]}>
            Payments
          </Text>
        </Pressable>
        <Pressable
          style={[styles.item, tab === "data" && styles.itemActive]}
          onPress={() => setTab("data")}
        >
          <Text style={[styles.itemText, tab === "data" && styles.itemTextActive]}>
            Data
          </Text>
        </Pressable>
      </View>
      <View style={styles.content}>
        {tab === "company" && <CompanyProfile />}
        {tab === "payments" && <PaymentsSettings />}
        {tab === "data" && <DataSettings />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    padding: 16,
    gap: 16,
    backgroundColor: "#f5f7fb",
  },
  sidebar: {
    width: 220,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 6,
  },
  item: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  itemActive: {
    backgroundColor: "#eef2ff",
  },
  itemText: {
    fontSize: 13,
    color: "#0f172a",
    fontWeight: "600",
  },
  itemTextActive: {
    color: "#1d4ed8",
  },
  content: {
    flex: 1,
  },
});
