import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { useState } from "react";
import { addExpense } from "../../storage/expenses.service";

export default function AddExpense() {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("General");
  const [note, setNote] = useState("");
  const [billDate, setBillDate] = useState(new Date().toISOString().slice(0, 10));

  async function handleSave() {
    if (!amount) return;
    await addExpense({ amount, category, note, date: billDate });
    setAmount("");
    setCategory("General");
    setNote("");
    setBillDate(new Date().toISOString().slice(0, 10));
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Add Spend</Text>
        <View style={styles.dateField}>
          <Text style={styles.label}>Spend Date</Text>
          <TextInput
            style={styles.input}
            value={billDate}
            onChangeText={setBillDate}
            placeholder="YYYY-MM-DD"
            type="date"
          />
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          value={amount}
          keyboardType="numeric"
          onChangeText={setAmount}
          placeholder="0"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Category</Text>
        <TextInput
          style={styles.input}
          value={category}
          onChangeText={setCategory}
          placeholder="Rent, Salary, Transport..."
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Note</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={note}
          onChangeText={setNote}
          placeholder="Optional note"
          multiline
        />
      </View>

      <Pressable style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Save Spend</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    maxWidth: 520,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  dateField: {
    minWidth: 180,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: "#111827",
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },
  textArea: {
    height: 80,
    paddingTop: 10,
  },
  button: {
    marginTop: 10,
    height: 42,
    borderRadius: 8,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
