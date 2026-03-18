import { View, Text, StyleSheet, TextInput } from "react-native";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";

export default function Daybook() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const invoices = useLiveQuery(() => db.invoices.toArray(), []);
  const supplierPayments = useLiveQuery(() => db.supplierPayments.toArray(), []);
  const expenses = useLiveQuery(() => db.expenses.toArray(), []);

  const cashIn = (invoices || [])
    .filter(
      (i) =>
        !i.isDeleted &&
        i.paymentStatus === "Paid" &&
        i.paymentType === "cash" &&
        i.date === date
    )
    .map((i) => ({
      id: i.invoiceId,
      date: i.date,
      label: `Invoice ${i.invoiceId}`,
      amount: Number(i.totalAmount || 0),
      type: "IN",
    }));

  const cashOutPayments = (supplierPayments || [])
    .filter((p) => p.date === date)
    .map((p) => ({
      id: p.id,
      date: p.date,
      label: `Supplier Payment`,
      amount: Number(p.amount || 0),
      type: "OUT",
    }));

  const cashOutExpenses = (expenses || [])
    .filter((e) => e.date === date)
    .map((e) => ({
      id: e.id,
      date: e.date,
      label: `Expense: ${e.category}`,
      amount: Number(e.amount || 0),
      type: "OUT",
    }));

  const cashInByType = (invoices || [])
    .filter((i) => !i.isDeleted && i.paymentStatus === "Paid" && i.date === date)
    .reduce((acc, i) => {
      const type = i.paymentType || "cash";
      acc[type] = acc[type] || { total: 0, items: [] };
      acc[type].total += Number(i.totalAmount || 0);
      acc[type].items.push({
        id: i.invoiceId,
        label: `Invoice ${i.invoiceId}`,
        amount: Number(i.totalAmount || 0),
      });
      return acc;
    }, {});

  const totalIn = Object.values(cashInByType).reduce(
    (sum, v) => sum + v.total,
    0
  );
  const totalPayments = cashOutPayments.reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = cashOutExpenses.reduce((sum, r) => sum + r.amount, 0);
  const totalOut = totalPayments + totalExpenses;

  const prevIn = (invoices || [])
    .filter(
      (i) =>
        !i.isDeleted &&
        i.paymentStatus === "Paid" &&
        i.paymentType === "cash" &&
        i.date < date
    )
    .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const prevOut =
    (supplierPayments || [])
      .filter((p) => p.date < date)
      .reduce((sum, p) => sum + Number(p.amount || 0), 0) +
    (expenses || [])
      .filter((e) => e.date < date)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const opening = prevIn - prevOut;
  const net = opening + totalIn - totalOut;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daybook</Text>
        <View style={styles.dateBox}>
          <Text style={styles.dateLabel}>Date</Text>
          <TextInput
            style={styles.dateInput}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            type="date"
          />
        </View>
      </View>

      <View style={styles.columns}>
        <View style={styles.col}>
          <Text style={styles.colTitle}>IN</Text>
          <View style={styles.card}>
            <View style={styles.rowItem}>
              <Text style={styles.rowLabel}>Opening Balance</Text>
              <Text style={styles.rowAmount}>₹{opening}</Text>
            </View>
            {Object.keys(cashInByType).length === 0 && (
              <Text style={styles.emptyText}>No cash in</Text>
            )}
            {Object.entries(cashInByType).map(([type, data]) => (
              <View key={type} style={styles.groupBox}>
                <View style={styles.rowItem}>
                  <Text style={styles.groupTitle}>{type}</Text>
                  <Text style={[styles.rowAmount, styles.in]}>
                    ₹{data.total}
                  </Text>
                </View>
                {data.items.map((it) => (
                  <View key={it.id} style={styles.subRow}>
                    <Text style={styles.subLabel}>{it.label}</Text>
                    <Text style={styles.subAmount}>₹{it.amount}</Text>
                  </View>
                ))}
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total In</Text>
              <Text style={styles.totalValue}>₹{totalIn}</Text>
            </View>
          </View>
        </View>

        <View style={styles.col}>
          <Text style={styles.colTitle}>OUT</Text>
          <View style={styles.card}>
            <View style={styles.groupBox}>
              <View style={styles.rowItem}>
                <Text style={styles.groupTitle}>Supplier Payments</Text>
                <Text style={[styles.rowAmount, styles.out]}>₹{totalPayments}</Text>
              </View>
              {cashOutPayments.map((r) => (
                <View key={r.id} style={styles.subRow}>
                  <Text style={styles.subLabel}>{r.label}</Text>
                  <Text style={styles.subAmount}>₹{r.amount}</Text>
                </View>
              ))}
              {!cashOutPayments.length && (
                <Text style={styles.emptyText}>No payments</Text>
              )}
            </View>
            <View style={styles.groupBox}>
              <View style={styles.rowItem}>
                <Text style={styles.groupTitle}>Expenses</Text>
                <Text style={[styles.rowAmount, styles.out]}>₹{totalExpenses}</Text>
              </View>
              {cashOutExpenses.map((r) => (
                <View key={r.id} style={styles.subRow}>
                  <Text style={styles.subLabel}>{r.label}</Text>
                  <Text style={styles.subAmount}>₹{r.amount}</Text>
                </View>
              ))}
              {!cashOutExpenses.length && (
                <Text style={styles.emptyText}>No expenses</Text>
              )}
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Out</Text>
              <Text style={styles.totalValue}>₹{totalOut}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.netBox}>
        <Text style={styles.netLabel}>Net Balance</Text>
        <Text style={styles.netValue}>₹{net}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f9fafb",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  dateBox: {
    alignItems: "flex-end",
    marginLeft: "auto",
  },
  dateLabel: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 4,
  },
  dateInput: {
    height: 36,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    minWidth: 130,
  },
  columns: {
    flexDirection: "row",
    gap: 16,
  },
  col: {
    flex: 1,
    gap: 8,
  },
  colTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6b7280",
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 8,
  },
  rowItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    fontSize: 12,
    color: "#111827",
  },
  rowAmount: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  groupBox: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 6,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
    textTransform: "uppercase",
  },
  subRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  subLabel: {
    fontSize: 12,
    color: "#475569",
  },
  subAmount: {
    fontSize: 12,
    color: "#111827",
    fontWeight: "600",
  },
  in: {
    color: "#16a34a",
    fontWeight: "700",
  },
  out: {
    color: "#dc2626",
    fontWeight: "700",
  },
  totalRow: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  totalValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  empty: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginTop: 8,
  },
  emptyText: {
    fontSize: 12,
    color: "#6b7280",
  },
  netBox: {
    marginTop: 12,
    alignItems: "flex-end",
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#0f172a",
  },
  netLabel: {
    fontSize: 11,
    color: "#94a3b8",
  },
  netValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f8fafc",
  },
});
