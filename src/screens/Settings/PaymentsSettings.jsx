import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { db } from "../../storage/db";

export default function PaymentsSettings() {
  const company = useLiveQuery(() => db.company.get("c1"), []);
  const [paymentTypes, setPaymentTypes] = useState([]);
  const [paymentInput, setPaymentInput] = useState("");

  useEffect(() => {
    if (!company) return;
    setPaymentTypes(company.paymentTypes || []);
  }, [company]);

  async function save(next) {
    await db.company.put({
      companyId: "c1",
      ...company,
      paymentTypes: next,
    });
  }

  async function addPaymentType() {
    const value = paymentInput.trim();
    if (!value) return;
    if (paymentTypes.includes(value)) {
      setPaymentInput("");
      return;
    }
    const next = [...paymentTypes, value];
    setPaymentTypes(next);
    setPaymentInput("");
    await save(next);
  }

  async function removePaymentType(value) {
    const next = paymentTypes.filter((t) => t !== value);
    setPaymentTypes(next);
    await save(next);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Payment Methods</Text>
      <Text style={styles.sub}>Configure payment types for invoices</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Add Method</Text>
        <View style={styles.paymentRow}>
          <TextInput
            style={styles.input}
            value={paymentInput}
            onChangeText={setPaymentInput}
            placeholder="cash, gpay, paytm..."
            onKeyPress={(e) => {
              if (e.nativeEvent.key === "Enter") addPaymentType();
            }}
          />
          <Pressable style={styles.addBtn} onPress={addPaymentType}>
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.chips}>
        {paymentTypes.map((t) => (
          <Pressable
            key={t}
            style={styles.chip}
            onPress={() => removePaymentType(t)}
          >
            <Text style={styles.chipText}>{t}</Text>
            <Text style={styles.chipX}>×</Text>
          </Pressable>
        ))}
        {!paymentTypes.length && (
          <Text style={styles.emptyHint}>No payment types yet</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    maxWidth: 640,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 16,
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  sub: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 6,
  },
  field: {
    gap: 4,
  },
  label: {
    fontSize: 12,
    color: "#6b7280",
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },
  paymentRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  addBtn: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  chips: {
    marginTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    backgroundColor: "#f1f5f9",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  chipText: {
    fontSize: 12,
    color: "#0f172a",
    fontWeight: "600",
  },
  chipX: {
    fontSize: 12,
    color: "#64748b",
  },
  emptyHint: {
    fontSize: 12,
    color: "#94a3b8",
  },
});
