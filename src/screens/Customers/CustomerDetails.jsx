import { View, Text, StyleSheet, Pressable } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { theme } from "../../styles/theme";
import { useNav } from "../../state/navigationState";

export default function CustomerDetail({ customerId }) {
  const { setNav } = useNav();
  const customer = useLiveQuery(
    () => db.customers.get(customerId),
    [customerId]
  );

  const invoices = useLiveQuery(
    () => db.invoices.where("customerId").equals(customerId).toArray(),
    [customerId]
  );

  const activeInvoices = invoices?.filter(i => !i.isDeleted) || [];

  const balance = activeInvoices
    .filter(i => i.paymentStatus !== "Paid")
    .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);

  if (!customer) return null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <Text style={styles.title}>Customer Details</Text>

      {/* Customer Info */}
      <View style={styles.card}>
        <InfoRow label="ID" value={customer.customerId} />
        <InfoRow label="Name" value={customer.name} />
        <InfoRow label="Phone" value={customer.phone} />
        <InfoRow label="Address" value={customer.address} />
      </View>

      {/* Balance */}
      <View style={[styles.balanceCard, { backgroundColor: balance > 0 ? theme.colors.secondary : theme.colors.primary }]}>
        <Text style={styles.balanceLabel}>Outstanding Balance</Text>
        <Text style={styles.balanceValue}>₹{balance}</Text>
      </View>

      {/* Invoices */}
      <Text style={styles.section}>Invoices</Text>

      {activeInvoices?.map(invoice => (
        <Pressable key={invoice.invoiceId} style={styles.invoiceCard} onPress={() => setNav({ screen: "invoices", selectedId: invoice.invoiceId })}>
          <InfoRow label="Invoice" value={invoice.invoiceId} />
          <InfoRow label="Date" value={invoice.date} />
          <InfoRow label="Total" value={`₹${invoice.totalAmount}`} />
          <InfoRow label="Status" value={invoice.paymentStatus} />
          <InfoRow label="Type" value={invoice.paymentType} />
        </Pressable>
      ))}
    </View>
  );
}

/* Small reusable row */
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

  section: {
    marginTop: 20,
    marginBottom: 8,
    fontSize: 20,
    fontWeight: "600",
    color: "#111827",
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
    paddingTop: 12,
  },

  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 8,
  },

  invoiceCard: {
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

  balanceCard: {
    marginTop: 24,
    padding: 16,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
  },

  balanceLabel: {
    color: theme.colors.sidebarText,
    fontSize: 12,
  },

  balanceValue: {
    color: theme.colors.sidebarText,
    fontSize: 22,
    fontWeight: "700",
    marginTop: 4,
  },
});
