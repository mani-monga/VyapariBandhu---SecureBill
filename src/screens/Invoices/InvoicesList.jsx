// src/screens/invoices/InvoicesList.jsx
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useNav } from "../../state/navigationState";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { deleteInvoice } from "../../storage/invoices.service";
import { useState } from "react";

export default function InvoicesList() {
  const { setNav, nav } = useNav();
  const [showArchived, setShowArchived] = useState(false);

  const invoices = useLiveQuery(
    () => db.invoices.toArray(),
    [],
    []
  );

  const visibleInvoices = (invoices || []).filter((i) =>
    showArchived ? i.isDeleted : !i.isDeleted
  );

  return (
    <View style={styles.list}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Sales</Text>
        <Pressable
          style={[styles.archiveToggle, showArchived && styles.archiveActive]}
          onPress={() => setShowArchived((s) => !s)}
        >
          <Text
            style={[
              styles.archiveText,
              showArchived && styles.archiveTextActive,
            ]}
          >
            {showArchived ? "Showing Archived" : "Show Archived"}
          </Text>
        </Pressable>
      </View>

      {!visibleInvoices.length && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            {showArchived ? "No archived invoices" : "No invoices yet"}
          </Text>
          <Text style={styles.emptySub}>
            {showArchived
              ? "Deleted invoices will show here."
              : "Create a sale to see it here."}
          </Text>
        </View>
      )}

      {visibleInvoices?.map(invoice => (
        <Pressable
          key={invoice.invoiceId}
          style={[
            styles.row,
            invoice.paymentStatus === "Paid"
              ? styles.paid
              : styles.unpaid,
            invoice.invoiceId === nav.selectedId && styles.rowSelected,
            invoice.isDeleted && styles.rowArchived,
          ]}
          onPress={() =>
            setNav({ screen: "invoices", selectedId: invoice.invoiceId })
          }
        >
        <View style={styles.rowLeft}>
          <Text style={styles.rowTitle}>{invoice.invoiceId}</Text>
          <Text style={styles.sub}>{invoice.paymentStatus}</Text>
        </View>
        <View style={styles.rowRight}>
          <Text style={styles.amount}>₹{invoice.totalAmount}</Text>
          {!invoice.isDeleted && (
            <Pressable
              onPress={() => deleteInvoice(invoice.invoiceId)}
              style={styles.deleteBtn}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          )}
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
    backgroundColor: "#f9fafb", 
  },
  header: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  row: {
    padding: 12,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  rowLeft: {
    gap: 4,
  },
  rowRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  rowSelected:{
    backgroundColor: "#f9fafb",
    boxShadow: `0 0 4px 0 rgba(0, 0, 0, 0.3)`,
  },
  rowArchived: {
    opacity: 0.6,
  },
  paid: {
    borderLeftColor: "#d1fae5",
    borderLeftWidth: 10,
    borderLeftStyle: "solid",
  },
  unpaid: {
    borderLeftColor: "#fee2e2",
    borderLeftWidth: 10,
    borderLeftStyle: "solid",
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
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#fee2e2",
  },
  deleteText: {
    fontSize: 11,
    color: "#b91c1c",
    fontWeight: "600",
  },
  archiveToggle: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#f3f4f6",
  },
  archiveActive: {
    backgroundColor: "#111827",
  },
  archiveText: {
    fontSize: 11,
    color: "#111827",
    fontWeight: "600",
  },
  archiveTextActive: {
    color: "#fff",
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
