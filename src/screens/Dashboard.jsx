import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../storage/db";
import { useNav } from "../state/navigationState";

export default function Dashboard() {
  const { setNav } = useNav();
  const today = new Date().toISOString().slice(0, 10);

  const invoices = useLiveQuery(() => db.invoices.toArray(), []);
  const purchases = useLiveQuery(() => db.purchases.toArray(), []);
  const supplierPayments = useLiveQuery(
    () => db.supplierPayments.toArray(),
    []
  );
  const expenses = useLiveQuery(() => db.expenses.toArray(), []);
  const customers = useLiveQuery(() => db.customers.toArray(), []);
  const products = useLiveQuery(() => db.products.toArray(), []);

  const activeInvoices = (invoices || []).filter((i) => !i.isDeleted);
  const todaySales = activeInvoices
    .filter((i) => i.date === today)
    .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);

  const todayPurchases = (purchases || [])
    .filter((p) => p.date === today)
    .reduce((sum, p) => sum + Number(p.totalAmount || 0), 0);

  const pendingDues = activeInvoices
    .filter((i) => i.paymentStatus !== "Paid")
    .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);

  const cashIn = activeInvoices
    .filter((i) => i.paymentStatus === "Paid" && i.paymentType === "cash")
    .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);

  const cashOut =
    (supplierPayments || []).reduce(
      (sum, p) => sum + Number(p.amount || 0),
      0
    ) +
    (expenses || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const todayCashIn = activeInvoices
    .filter(
      (i) =>
        i.date === today &&
        i.paymentStatus === "Paid" &&
        i.paymentType === "cash"
    )
    .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);

  const todayCashOut =
    (supplierPayments || [])
      .filter((p) => p.date === today)
      .reduce((sum, p) => sum + Number(p.amount || 0), 0) +
    (expenses || [])
      .filter((e) => e.date === today)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const prevBalance = (() => {
    const prevIn = activeInvoices
      .filter(
        (i) =>
          i.date < today &&
          i.paymentStatus === "Paid" &&
          i.paymentType === "cash"
      )
      .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
    const prevOut =
      (supplierPayments || [])
        .filter((p) => p.date < today)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0) +
      (expenses || [])
        .filter((e) => e.date < today)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);
    return prevIn - prevOut;
  })();

  const netToday = todayCashIn - todayCashOut;
  const isMac =
    Platform.OS === "macos" ||
    Platform.OS === "ios" ||
    (Platform.OS === "web" &&
      typeof navigator !== "undefined" &&
      /Mac/.test(navigator.platform));
  const mod = isMac ? "Cmd" : "Ctrl";

  const lowStock = (products || []).filter((p) => Number(p.stock || 0) < 10)
    .length;

  const recentInvoices = activeInvoices
    .slice()
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 5);

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.heroTitle}>Business Snapshot</Text>
          <Text style={styles.heroSub}>
            Live view of sales, purchases, dues, and stock health
          </Text>
        </View>
        <View style={styles.heroActions}>
          <ActionBtn
            label="+ New Invoice"
            onPress={() => setNav({ screen: "addInvoice", selectedId: null })}
          />
          <ActionBtn
            label="+ Purchase"
            onPress={() => setNav({ screen: "addPurchase", selectedId: null })}
          />
          <ActionBtn
            label="+ Customer"
            onPress={() => setNav({ screen: "addCustomer", selectedId: null })}
          />
          <ActionBtn
            label="+ Spend"
            onPress={() => setNav({ screen: "addExpense", selectedId: null })}
          />
        </View>
      </View>

      {/* Day Book */}
      <View style={styles.daybook}>
        <View style={styles.daybookHead}>
          <Text style={styles.daybookTitle}>Day Book</Text>
          <Text style={styles.daybookDate}>{today}</Text>
        </View>
        <View style={styles.daybookGrid}>
          <DayItem label="Prev Balance" value={`₹${prevBalance}`} />
          <DayItem label="Cash In" value={`₹${todayCashIn}`} positive />
          <DayItem label="Cash Out" value={`₹${todayCashOut}`} negative />
          <DayItem label="Net" value={`₹${netToday}`} strong />
        </View>
      </View>

      {/* Big Tiles */}
      <View style={styles.tilesRow}>
        <StatCard
          title="Today's Sales"
          value={`₹${todaySales}`}
          accent="sales"
          hint={`${mod}+6`}
          onPress={() => setNav({ screen: "invoices", selectedId: null })}
        />
        <StatCard
          title="Today's Purchases"
          value={`₹${todayPurchases}`}
          accent="purchase"
          hint={`${mod}+5`}
          onPress={() => setNav({ screen: "purchases", selectedId: null })}
        />
      </View>
      <View style={styles.tilesRow}>
        <StatCard
          title="Pending Dues"
          value={`₹${pendingDues}`}
          accent="dues"
          hint={`${mod}+3`}
          onPress={() => setNav({ screen: "customers", selectedId: null })}
        />
        <StatCard
          title="Low Stock Items"
          value={String(lowStock)}
          accent="stock"
          hint={`${mod}+2`}
          onPress={() => setNav({ screen: "inventory", selectedId: null })}
        />
      </View>
      <View style={styles.tilesRow}>
        <StatCard
          title="Cash In"
          value={`₹${cashIn}`}
          accent="sales"
          hint={`${mod}+6`}
          onPress={() => setNav({ screen: "invoices", selectedId: null })}
        />
        <StatCard
          title="Cash Out"
          value={`₹${cashOut}`}
          accent="dues"
          hint={`${mod}+4`}
          onPress={() => setNav({ screen: "daybook", selectedId: null })}
        />
      </View>

      <View style={styles.grid}>
        {/* Recent Invoices */}
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Recent Invoices</Text>
          {!recentInvoices.length && (
            <View style={styles.card}>
              <Text style={styles.empty}>No invoices yet</Text>
            </View>
          )}
          {!!recentInvoices.length && (
            <View style={styles.card}>
              {recentInvoices.map((i) => (
                <View key={i.invoiceId} style={styles.row}>
                  <Text style={styles.rowTitle}>{i.invoiceId}</Text>
                  <Text style={styles.rowValue}>₹{i.totalAmount}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Overview */}
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Overview</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.rowTitle}>Customers</Text>
              <Text style={styles.rowValue}>{customers?.length || 0}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowTitle}>Products</Text>
              <Text style={styles.rowValue}>{products?.length || 0}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowTitle}>Suppliers</Text>
              <Text style={styles.rowValue}>
                {new Set(
                  (purchases || []).map((p) => p.partyName || p.partyId || "Supplier")
                ).size}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

/* ---------- Components ---------- */

function StatCard({ title, value, accent, onPress, hint }) {
  const accentStyles = {
    sales: styles.accentSales,
    purchase: styles.accentPurchase,
    dues: styles.accentDues,
    stock: styles.accentStock,
  };
  return (
    <Pressable style={[styles.statCard, accentStyles[accent]]} onPress={onPress}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statHint}>
        Tap for details {hint ? `• ${hint}` : ""}
      </Text>
    </Pressable>
  );
}

function ActionBtn({ label, onPress }) {
  return (
    <Pressable style={styles.actionBtn} onPress={onPress}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function DayItem({ label, value, positive, negative, strong }) {
  return (
    <View style={styles.dayItem}>
      <Text style={styles.dayLabel}>{label}</Text>
      <Text
        style={[
          styles.dayValue,
          positive && styles.dayPositive,
          negative && styles.dayNegative,
          strong && styles.dayStrong,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    gap: 18,
    backgroundColor: "#f5f7fb",
  },
  hero: {
    borderRadius: 16,
    padding: 18,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#111827",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroText: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f8fafc",
  },
  heroSub: {
    marginTop: 4,
    fontSize: 12,
    color: "#94a3b8",
  },
  heroActions: {
    flexDirection: "row",
    gap: 10,
  },
  tilesRow: {
    flexDirection: "row",
    gap: 16,
  },
  statCard: {
    flex: 1,
    minHeight: 120,
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    justifyContent: "space-between",
  },
  accentSales: {
    borderLeftWidth: 6,
    borderLeftColor: "#22c55e",
  },
  accentPurchase: {
    borderLeftWidth: 6,
    borderLeftColor: "#38bdf8",
  },
  accentDues: {
    borderLeftWidth: 6,
    borderLeftColor: "#f97316",
  },
  accentStock: {
    borderLeftWidth: 6,
    borderLeftColor: "#e11d48",
  },
  statTitle: {
    fontSize: 12,
    color: "#6b7280",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
  },
  statHint: {
    fontSize: 11,
    color: "#94a3b8",
  },
  grid: {
    flexDirection: "row",
    gap: 16,
  },
  panel: {
    flex: 1,
    gap: 8,
  },
  panelTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  actionBtn: {
    backgroundColor: "#2563eb",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  actionText: {
    color: "#fff",
    fontWeight: "700",
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 8,
  },
  empty: {
    color: "#6b7280",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rowTitle: {
    fontSize: 13,
    color: "#111827",
    fontWeight: "600",
  },
  rowValue: {
    fontSize: 13,
    color: "#111827",
    fontWeight: "600",
  },
  daybook: {
    backgroundColor: "#0b1220",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111827",
  },
  daybookHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  daybookTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#e2e8f0",
  },
  daybookDate: {
    fontSize: 12,
    color: "#94a3b8",
  },
  daybookGrid: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  dayItem: {
    flexBasis: "48%",
    backgroundColor: "#0f172a",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  dayLabel: {
    fontSize: 11,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dayValue: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: "700",
    color: "#e2e8f0",
  },
  dayPositive: {
    color: "#22c55e",
  },
  dayNegative: {
    color: "#f97316",
  },
  dayStrong: {
    fontSize: 20,
  },
});
