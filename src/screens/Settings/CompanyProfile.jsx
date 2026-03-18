import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { db } from "../../storage/db";

export default function CompanyProfile() {
  const company = useLiveQuery(() => db.company.get("c1"), []);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    email: "",
    gst: "",
  });

  useEffect(() => {
    if (!company) return;
    setForm({
      name: company.name || "",
      phone: company.phone || "",
      address: company.address || "",
      email: company.email || "",
      gst: company.gst || "",
    });
  }, [company]);

  async function save() {
    await db.company.put({
      companyId: "c1",
      ...form,
    });
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Company Profile</Text>
      <Text style={styles.sub}>Update your business details</Text>

      <Field
        label="Company Name"
        value={form.name}
        onChange={(v) => setForm({ ...form, name: v })}
      />
      <Field
        label="Phone"
        value={form.phone}
        onChange={(v) => setForm({ ...form, phone: v })}
      />
      <Field
        label="Email"
        value={form.email}
        onChange={(v) => setForm({ ...form, email: v })}
      />
      <Field
        label="GST"
        value={form.gst}
        onChange={(v) => setForm({ ...form, gst: v })}
      />
      <Field
        label="Address"
        value={form.address}
        onChange={(v) => setForm({ ...form, address: v })}
        multiline
      />


      <Pressable style={styles.button} onPress={save}>
        <Text style={styles.buttonText}>Save Profile</Text>
      </Pressable>
    </View>
  );
}

function Field({ label, value, onChange, multiline }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.textArea]}
        value={value}
        onChangeText={onChange}
        multiline={multiline}
      />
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
  textArea: {
    height: 80,
    paddingTop: 10,
  },
  button: {
    marginTop: 6,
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
