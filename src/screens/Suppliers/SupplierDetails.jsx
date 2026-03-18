import { View, Text, StyleSheet, TextInput, Pressable } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { useState } from "react";
import { addSupplierPayment } from "../../storage/suppliers.service";

export default function SupplierDetail({ supplierId }) {
  const purchases = useLiveQuery(() => db.purchases.toArray(), []);
  const payments = useLiveQuery(() => db.supplierPayments.toArray(), []);
  const company = useLiveQuery(() => db.company.get("c1"), []);
  const paymentTypes = company?.paymentTypes || ["cash", "upi", "bank"];
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [paymentType, setPaymentType] = useState("cash");

  const list = (purchases || []).filter((p) => {
    const key = p.partyId || p.partyName || "Supplier";
    return key === supplierId;
  });

  const total = list.reduce((sum, p) => sum + Number(p.totalAmount || 0), 0);
  const supplierPayments = (payments || [])
    .filter((p) => p.supplierId === supplierId);
  const paid = supplierPayments
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const outstanding = Math.max(0, total - paid);
  const overpaid = Math.max(0, paid - total);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Supplier Details</Text>

      <View style={styles.card}>
        <InfoRow label="Name" value={supplierId} />
        <InfoRow label="Total Purchases" value={`₹${total}`} />
        <InfoRow label="Payments" value={`₹${paid}`} />
        <InfoRow label="Outstanding" value={`₹${outstanding}`} />
        {overpaid > 0 && (
          <View style={styles.overpayBadge}>
            <Text style={styles.overpayText}>
              Extra payment: ₹{overpaid}
            </Text>
          </View>
        )}
        <InfoRow label="Purchase Count" value={String(list.length)} />
      </View>

      <Text style={styles.sectionTitle}>Add Payment</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Amount</Text>
          <TextInput
            style={styles.input}
            value={amount}
            keyboardType="numeric"
            onChangeText={setAmount}
            placeholder="0"
          />
        </View>
        <View style={styles.typeChips}>
          {paymentTypes.map((t) => (
            <Pressable
              key={t}
              style={[styles.typeChip, paymentType === t && styles.typeChipActive]}
              onPress={() => setPaymentType(t)}
            >
              <Text style={[styles.typeChipText, paymentType === t && styles.typeChipTextActive]}>
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Note</Text>
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="Payment note"
          />
        </View>
        <Pressable
          style={styles.payBtn}
          onPress={async () => {
            if (!amount) return;
            await addSupplierPayment({
              supplierId,
              amount,
              note,
              paymentType,
            });
            setAmount("");
            setNote("");
          }}
        >
          <Text style={styles.payText}>Record Payment</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Purchases</Text>

      {!list.length && (
        <View style={styles.emptyRow}>
          <Text style={styles.emptyText}>No purchases yet</Text>
        </View>
      )}

      {list.map((p) => (
        <View key={p.purchaseId} style={styles.purchaseCard}>
          <InfoRow label="Purchase" value={p.purchaseId} />
          <InfoRow label="Date" value={p.date} />
          <InfoRow label="Total" value={`₹${p.totalAmount ?? 0}`} />
          <InfoRow
            label="Items"
            value={p.items?.length ? String(p.items.length) : "0"}
          />
        </View>
      ))}

      <Text style={styles.sectionTitle}>Payment Records</Text>

      {!supplierPayments.length && (
        <View style={styles.emptyRow}>
          <Text style={styles.emptyText}>No payments recorded</Text>
        </View>
      )}

      {supplierPayments.map((p) => (
        <View key={p.id} style={styles.purchaseCard}>
          <InfoRow label="Date" value={p.date} />
          <InfoRow label="Amount" value={`₹${p.amount ?? 0}`} />
          <InfoRow label="Type" value={p.paymentType || "cash"} />
          <InfoRow label="Note" value={p.note || "—"} />
        </View>
      ))}
    </View>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "—"}</Text>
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
    marginBottom: 12,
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
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 8,
  },
  purchaseCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginTop: 10,
    gap: 6,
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
  input: {
    height: 36,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    minWidth: 120,
    textAlign: "right",
  },
  typeChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  typeChip: {
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  typeChipActive: {
    backgroundColor: "#2563eb",
  },
  typeChipText: {
    fontSize: 12,
    color: "#0f172a",
    fontWeight: "600",
  },
  typeChipTextActive: {
    color: "#fff",
  },
  payBtn: {
    marginTop: 8,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  payText: {
    color: "#fff",
    fontWeight: "600",
  },
  overpayBadge: {
    backgroundColor: "#fef3c7",
    borderWidth: 1,
    borderColor: "#f59e0b",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  overpayText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#92400e",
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
});
