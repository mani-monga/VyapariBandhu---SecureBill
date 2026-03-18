import { View, Text, StyleSheet, Pressable } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../storage/db";
import { MaterialIcons } from "@expo/vector-icons";
import { theme } from "../../styles/theme";
import { deleteInvoice } from "../../storage/invoices.service";
import { useNav } from "../../state/navigationState";
import { printNodeById } from "../../common/print";

export default function InvoiceDetail({ invoiceId }) {
  const { setNav } = useNav();
  const invoice = useLiveQuery(() => db.invoices.get(invoiceId), [invoiceId]);

  const invoiceItems = useLiveQuery(
    () => db.invoiceItems.where("invoiceId").equals(invoiceId).toArray(),
    [invoiceId]
  );

  const products = useLiveQuery(() => db.products.toArray(), []);

  const customers = useLiveQuery(() => db.customers.toArray(), [], []);

  const company = useLiveQuery(() => db.company.get("c1"), [], {});

  if (!invoice || !products) return null;

  /* -------- product lookup map -------- */
  const productMap = {};
  products.forEach((p) => {
    productMap[p.productId] = p;
  });

  const customerMap = {};
  customers.forEach((c) => {
    customerMap[String(c.customerId)] = c;
  });

  const customer = customerMap[String(invoice.customerId)];
  function handlePrint() {
    printNodeById("print-area");
  }
  return (
    <View style={styles.wrapper}>
      {/* ACTIONS */}
      <View style={styles.actions}>
        <View style={styles.actionRow}>
          <Pressable style={styles.printBtn} onPress={handlePrint}>
            <Text style={styles.printText}>Print Invoice</Text>
          </Pressable>
          {!invoice?.isDeleted && (
            <Pressable
              style={styles.deleteBtn}
              onPress={async () => {
                await deleteInvoice(invoiceId);
                setNav({ screen: "invoices", selectedId: null });
              }}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          )}
        </View>
      </View>
      <View style={styles.container} nativeID="print-area">
        {company && (
          <View style={styles.companyBox}>
            <Text style={styles.companyName}>{company.name}</Text>
            {company.phone && (
              <Text style={styles.meta}>
                <MaterialIcons name="phone" size={11} color="black" />
                <Text>{company.phone}</Text>
              </Text>
            )}
            {company.address && (
              <Text style={styles.meta}>{company.address}</Text>
            )}

            {company.gst && (
              <Text style={styles.meta}>
                <MaterialIcons name="description" size={11} color="black" />
                <Text>{company.gst}</Text>
              </Text>
            )}
          </View>
        )}

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.invoiceMeta}>
            <Text style={styles.title}>Invoice</Text>
            <Text style={styles.invoiceNo}>{invoice.invoiceId}</Text>
          </View>

          {/* CUSTOMER DETAILS */}
          {customer && (
            <View style={styles.customerBox}>
              <Text style={styles.customerName}>{customer.name}</Text>
              {customer.phone && (
                <Text style={styles.meta}>
                  <MaterialIcons name="phone" size={11} color="black" />
                  <Text>{customer.phone}</Text>
                </Text>
              )}
              {customer.address && (
                <Text style={styles.meta}>{customer.address}</Text>
              )}
            </View>
          )}
        </View>

        {/* TABLE HEADER */}
        <View style={[styles.row, styles.tableHeader]}>
          <Text style={[styles.cell, styles.flex2]}>Item</Text>
          <Text style={styles.cell}>Qty</Text>
          <Text style={styles.cell}>Rate</Text>
          <Text style={[styles.cell, { textAlign: "right" }]}>Amount</Text>
        </View>

        {/* ITEMS */}
        {invoiceItems?.map((item) => {
          const product = productMap[String(item.productId)];
          const amount = item.qty * item.rate;

          return (
            <View key={item.id} style={styles.row}>
              <Text style={[styles.cell, styles.flex2]}>
                {product?.name ?? "—"}
                {item.description && (
                  <Text style={styles.description}>{item.description}</Text>
                )}
              </Text>
              <Text style={styles.cell}>{item.qty}</Text>
              <Text style={styles.cell}>₹{item.rate}</Text>
              <Text style={[styles.cell, { textAlign: "right" }]}>
                ₹{amount}
              </Text>
            </View>
          );
        })}

        {/* Footer */}
        <View style={styles.BillDetails}>
          {/* TOTAL */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{invoice.totalAmount}</Text>
          </View>

          {/* Payment status can be Partial, Paid, Unpaid */}

          {/* Payment Status */}
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Payment Status</Text>
            <Text style={styles.paymentValue}>{invoice.paymentStatus}</Text>
          </View>

          {/* Payment Information Box */}
          <View style={styles.paymentInfoBox}>
            {/* Payment Type */}
            {invoice.paymentType !== "Unpaid" && (
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Payment Type</Text>
                <Text style={styles.paymentValue}>{invoice.paymentType}</Text>
              </View>
            )}

            {/* Balance */}
            {(invoice.paymentStatus === "Partial" ||
              invoice.paymentStatus === "Pending") && (
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Balance</Text>
                <Text style={styles.paymentValue}>{invoice.balance}</Text>
              </View>
            )}
          </View>

          <Text style={styles.footerText}>Thank you for your business!</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    gap: 20,
  },

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
    width: "100%",
    overflow: "scroll",
  },

  companyBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    paddingBottom: 12,
    gap: 8,
  },

  companyName: {
    fontSize: 24,
    fontWeight: "600",
    width: "100%",
    textAlign: "center",
  },

  customerBox: {
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 8,
  },

  customerName: {
    fontSize: 16,
    fontWeight: "600",
  },

  invoiceMeta: {
    alignItems: "flex-start",
  },
  meta: {
    fontSize: 12,
    color: "#374151",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },

  header: {
    marginBottom: 16,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "left",
  },

  invoiceNo: {
    color: "#6b7280",
    marginTop: 4,
    textAlign: "left",
  },

  row: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },

  tableHeader: {
    backgroundColor: "#f9fafb",
  },

  cell: {
    flex: 1,
    fontSize: 14,
  },

  description: {
    fontSize: 12,
    color: "#6b7280",
    marginLeft: 20,
  },

  flex2: {
    flex: 2,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    gap: 12,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 2,
    borderColor: "#111827",
  },

  totalLabel: {
    fontSize: 24,
    lineHeight: 24,
    fontWeight: "700",
    margin: 0,
  },

  totalValue: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
  },

  BillDetails: {
    marginTop: "auto",
    gap: 12,
  },

  paymentInfoBox: {
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 8,
  },

  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  paymentLabel: {
    fontSize: 14,
    fontWeight: "600",
  },

  paymentValue: {
    fontSize: 14,
    fontWeight: "600",
  },

  footerText: {
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 12,
  },

  actions: {
    marginTop: 24,
    alignItems: "flex-end",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },

  printBtn: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },

  printText: {
    color: "#fff",
    fontWeight: "600",
  },
  deleteBtn: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  deleteText: {
    color: "#b91c1c",
    fontWeight: "600",
  },
});
