import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import AutoFill from "../../common/AutoFill";
import { db } from "../../storage/db";
import { createPurchase } from "../../storage/purchase.service";
import { v4 as uuidv4 } from "uuid";
import { addSupplier } from "../../storage/suppliers.service";
import { addSupplierPayment } from "../../storage/suppliers.service";

function today() {
  return new Date().toISOString().slice(0, 10);
}

async function generatePurchaseId() {
  const prefix = today();
  const list = await db.purchases
    .where("purchaseId")
    .startsWith(prefix)
    .toArray();

  if (!list.length) return `${prefix}-001`;

  const last = list
    .map((p) => p.purchaseId)
    .sort()
    .pop();

  const next = String(Number(last.split("-").pop()) + 1).padStart(3, "0");
  return `${prefix}-${next}`;
}

export default function AddPurchase() {
  const products = useLiveQuery(() => db.products.toArray(), []);
  const suppliers = useLiveQuery(() => db.suppliers.toArray(), []);

  const [purchaseId, setPurchaseId] = useState("");
  const [partyName, setPartyName] = useState("");
  const [partyId, setPartyId] = useState("");
  const rowRefs = useRef([]);
  const [rows, setRows] = useState([createRow()]);
  const [openRow, setOpenRow] = useState(-1);
  const [activeProductIndex, setActiveProductIndex] = useState(-1);
  const [paymentStatus, setPaymentStatus] = useState("Unpaid");
  const [paymentType, setPaymentType] = useState("cash");
  const [paymentPaid, setPaymentPaid] = useState("");
  const [billDate, setBillDate] = useState(new Date().toISOString().slice(0, 10));

  const [supplierQuery, setSupplierQuery] = useState("");
  const [openSupplierField, setOpenSupplierField] = useState(false);
  const [activeSupplierIndex, setActiveSupplierIndex] = useState(-1);

  function createRow() {
    return {
      productId: "",
      name: "",
      desc: "",
      qty: "",
      rate: "",
    };
  }

  useEffect(() => {
    async function initId() {
      const id = await generatePurchaseId();
      setPurchaseId(id);
    }
    initId();
  }, []);

  useEffect(() => {
    if (!partyName && !partyId) return;
    setTimeout(() => {
      rowRefs.current[0]?.focus?.();
    }, 0);
  }, [partyName, partyId]);

  const productResults = useMemo(() => {
    const q = rows[openRow]?.name || "";
    if (!q || !products) return [];
    return products
      .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
      .map((p) => ({
        id: p.productId,
        label: p.name,
        sub: p.category,
        rate: p.price,
        type: "Product",
        icon: "inventory-2",
      }));
  }, [rows, openRow, products]);

  const supplierResults = useMemo(() => {
    if (!supplierQuery || !suppliers) return [];
    return suppliers
      .filter((s) =>
        s.name.toLowerCase().includes(supplierQuery.toLowerCase())
      )
      .map((s) => ({
        id: s.supplierId,
        label: s.name,
        sub: s.phone,
        type: "Supplier",
        icon: "store",
      }));
  }, [supplierQuery, suppliers]);

  function handleKeyPress(e, results, closeFn, setIndex, activeIndex, onSelect) {
    if (!results.length) return;

    if (e.nativeEvent.key === "ArrowDown") {
      setIndex((i) => Math.min(i + 1, results.length - 1));
    }

    if (e.nativeEvent.key === "ArrowUp") {
      setIndex((i) => Math.max(i - 1, 0));
    }

    if (e.nativeEvent.key === "Enter" || e.nativeEvent.key === "Tab") {
      const idx = activeIndex >= 0 ? activeIndex : 0;
      onSelect(results[idx]);
    }

    if (e.nativeEvent.key === "Escape") {
      closeFn();
      setIndex(-1);
    }
  }

  function updateRow(index, patch) {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  }

  function selectProduct(p) {
    if (openRow < 0) return;
    updateRow(openRow, {
      productId: p.id,
      name: p.label,
      rate: String(p.rate ?? ""),
    });
    setActiveProductIndex(-1);
    setOpenRow(-1);
  }

  function selectSupplier(s) {
    setPartyId(s.id);
    setPartyName(s.label);
    setSupplierQuery(s.label);
    setOpenSupplierField(false);
    setActiveSupplierIndex(-1);
  }

  function addRow() {
    setRows((prev) => {
      const last = prev[prev.length - 1];
      const hasData = !!(last?.name || last?.qty || last?.rate || last?.desc);
      if (!hasData) return prev;
      return [...prev, createRow()];
    });
    setTimeout(() => {
      const idx = rows.length;
      rowRefs.current[idx]?.name?.focus?.();
    }, 0);
  }

  function pruneEmptyRows() {
    setRows((prev) => {
      const filtered = prev.filter((r) => r.name || r.desc || r.qty || r.rate);
      return filtered.length ? filtered : [createRow()];
    });
  }

  function focusNext(rowIndex, field) {
    const order = ["name", "desc", "qty", "rate"];
    const currentIdx = order.indexOf(field);
    if (currentIdx === -1) return;
    if (currentIdx < order.length - 1) {
      rowRefs.current[rowIndex]?.[order[currentIdx + 1]]?.focus?.();
    } else {
      const row = rows[rowIndex];
      const isComplete = row?.name && row?.qty && row?.rate;
      if (isComplete) {
        if (rows[rowIndex + 1]) {
          rowRefs.current[rowIndex + 1]?.name?.focus?.();
        } else {
          addRow();
        }
      }
    }
  }

  function removeRow(index) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  const totalAmount = rows.reduce((sum, item) => {
    const qty = Number(item.qty) || 0;
    const rate = Number(item.rate) || 0;
    return sum + qty * rate;
  }, 0);

  async function savePurchase() {
    const prepared = [];
    for (const row of rows) {
      const qty = Number(row.qty);
      const rate = Number(row.rate);
      const name = row.name;
      if (!name || !qty || !rate) continue;

      let productId = row.productId;
      if (!productId) {
        const existing = products?.find(
          (p) => p.name.toLowerCase() === name.toLowerCase()
        );
        if (existing) {
          productId = existing.productId;
        } else {
          productId = uuidv4();
          await db.products.add({
            productId,
            name,
            category: "Uncategorized",
            price: rate,
            stock: 0,
          });
        }
      }

      prepared.push({
        productId,
        name,
        description: row.desc,
        qty,
        rate,
      });
    }

    const paid =
      paymentStatus === "Paid"
        ? totalAmount
        : paymentStatus === "Partial"
        ? Number(paymentPaid || 0)
        : 0;
    const balance = Math.max(0, totalAmount - paid);

    await createPurchase({
      purchaseId,
      partyId: partyId || partyName,
      partyName,
      date: billDate,
      items: prepared,
      totalAmount,
      paymentStatus,
      paymentType: paymentStatus === "Unpaid" ? "Unpaid" : paymentType,
      paymentPaid: paid,
      balance,
    });

    if (paymentStatus !== "Unpaid" && (partyId || partyName)) {
      await addSupplierPayment({
        supplierId: partyId || partyName,
        amount: paid,
        paymentType,
        note: `Payment for ${purchaseId}`,
      });
    }

    setPartyName("");
    setPartyId("");
    setSupplierQuery("");
    setRows([createRow()]);
    setPaymentStatus("Unpaid");
    setPaymentType("cash");
    setPaymentPaid("");
    setBillDate(new Date().toISOString().slice(0, 10));

    const newId = await generatePurchaseId();
    setPurchaseId(newId);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Purchase Voucher {purchaseId}</Text>

      <View style={styles.rowHeader}>
        <View style={[styles.field, styles.flex1]}>
          <Text style={styles.label}>Supplier Name</Text>
          <TextInput
            style={styles.input}
            value={supplierQuery || partyName}
            placeholder="Search supplier"
            onChangeText={(text) => {
              setSupplierQuery(text);
              setOpenSupplierField(true);
              setActiveSupplierIndex(-1);
            }}
            onFocus={() => {
              setOpenSupplierField(true);
              setActiveSupplierIndex(-1);
            }}
            onBlur={() => {
              setOpenSupplierField(false);
              setActiveSupplierIndex(-1);
            }}
            onKeyPress={(e) => {
              if (!supplierResults.length) return;
              if (e.nativeEvent.key === "ArrowDown") {
                setActiveSupplierIndex((i) =>
                  Math.min(i + 1, supplierResults.length - 1)
                );
              }
              if (e.nativeEvent.key === "ArrowUp") {
                setActiveSupplierIndex((i) => Math.max(i - 1, 0));
              }
              if (e.nativeEvent.key === "Enter" || e.nativeEvent.key === "Tab") {
                if (activeSupplierIndex >= 0) {
                  selectSupplier(supplierResults[activeSupplierIndex]);
                }
              }
              if (e.nativeEvent.key === "Escape") {
                setOpenSupplierField(false);
                setActiveSupplierIndex(-1);
              }
            }}
          />
          <AutoFill
            data={supplierResults}
            visible={openSupplierField && supplierResults.length > 0}
            activeIndex={activeSupplierIndex}
            onSelect={selectSupplier}
          />
          {supplierQuery && supplierResults.length === 0 && (
            <View style={styles.inlineAdd}>
              <Text style={styles.inlineText}>No supplier found.</Text>
              <Pressable
                style={styles.inlineBtn}
                onPress={async () => {
                  const id = await addSupplier({
                    name: supplierQuery.trim(),
                  });
                  selectSupplier({ id, label: supplierQuery.trim() });
                }}
              >
                <Text style={styles.inlineBtnText}>
                  Add "{supplierQuery.trim()}"
                </Text>
              </Pressable>
            </View>
          )}
        </View>
        <View style={[styles.field, styles.dateField]}>
          <Text style={styles.label}>Purchase Date</Text>
          <TextInput
            style={styles.input}
            value={billDate}
            onChangeText={setBillDate}
            placeholder="YYYY-MM-DD"
            type="date"
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Items</Text>

      <View style={styles.tableHeader}>
        <Text style={[styles.th, styles.thItem]}>Item</Text>
        <Text style={[styles.th, styles.thDesc]}>Desc</Text>
        <Text style={styles.th}>Qty</Text>
        <Text style={styles.th}>Rate</Text>
        <Text style={styles.th}>Amount</Text>
      </View>

      {rows.map((row, idx) => (
        <View key={`row-${idx}`} style={styles.tableRow}>
          <View style={styles.cellItem}>
            <TextInput
              ref={(el) => {
                rowRefs.current[idx] = rowRefs.current[idx] || {};
                rowRefs.current[idx].name = el;
              }}
              style={styles.inputCell}
              value={row.name}
              placeholder="Item"
              onFocus={() => {
                setOpenRow(idx);
                setActiveProductIndex(-1);
              }}
              onChangeText={(text) => {
                updateRow(idx, { name: text, productId: "" });
                setOpenRow(idx);
                setActiveProductIndex(-1);
              }}
              onKeyPress={(e) => {
                handleKeyPress(
                  e,
                  productResults,
                  () => setOpenRow(-1),
                  setActiveProductIndex,
                  activeProductIndex,
                  selectProduct
                );
                if (e.nativeEvent.key === "Enter") {
                  focusNext(idx, "name");
                }
              }}
            />
            {openRow === idx && (
              <AutoFill
                data={productResults}
                visible={openRow === idx}
                activeIndex={activeProductIndex}
                onSelect={selectProduct}
              />
            )}
          </View>
          <TextInput
            style={[styles.inputCell, styles.cellDesc]}
            value={row.desc}
            placeholder="Desc"
            onChangeText={(text) => updateRow(idx, { desc: text })}
            onBlur={pruneEmptyRows}
            ref={(el) => {
              rowRefs.current[idx] = rowRefs.current[idx] || {};
              rowRefs.current[idx].desc = el;
            }}
            onKeyPress={(e) => {
              if (e.nativeEvent.key === "Enter") {
                focusNext(idx, "desc");
              }
            }}
          />
          <TextInput
            style={styles.inputCell}
            value={String(row.qty)}
            keyboardType="numeric"
            onChangeText={(v) => updateRow(idx, { qty: v })}
            onBlur={pruneEmptyRows}
            ref={(el) => {
              rowRefs.current[idx] = rowRefs.current[idx] || {};
              rowRefs.current[idx].qty = el;
            }}
            onKeyPress={(e) => {
              if (e.nativeEvent.key === "Enter") {
                focusNext(idx, "qty");
              }
            }}
          />
          <TextInput
            style={styles.inputCell}
            value={String(row.rate)}
            keyboardType="numeric"
            onChangeText={(v) => updateRow(idx, { rate: v })}
            onBlur={pruneEmptyRows}
            ref={(el) => {
              rowRefs.current[idx] = rowRefs.current[idx] || {};
              rowRefs.current[idx].rate = el;
            }}
            onKeyPress={(e) => {
              if (e.nativeEvent.key === "Enter") {
                focusNext(idx, "rate");
              }
            }}
          />
          <View style={styles.amountCell}>
            <Text style={styles.amountText}>
              ₹{(Number(row.qty) || 0) * (Number(row.rate) || 0)}
            </Text>
            {rows.length > 1 && (
              <Pressable onPress={() => removeRow(idx)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            )}
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Payment</Text>
      <View style={styles.tabs}>
        {["Paid", "Partial", "Unpaid"].map((s) => (
          <Pressable
            key={s}
            style={[styles.tab, paymentStatus === s && styles.activeTab]}
            onPress={() => setPaymentStatus(s)}
          >
            <Text style={paymentStatus === s ? styles.activeText : styles.tabText}>
              {s}
            </Text>
          </Pressable>
        ))}
      </View>
      {paymentStatus !== "Unpaid" && (
        <TextInput
          style={styles.input}
          value={paymentType}
          onChangeText={setPaymentType}
          placeholder="cash / upi / bank"
        />
      )}
      {paymentStatus === "Partial" && (
        <View style={styles.partialBox}>
          <Text style={styles.label}>Amount Paid</Text>
          <TextInput
            style={styles.input}
            value={paymentPaid}
            keyboardType="numeric"
            onChangeText={setPaymentPaid}
            placeholder="0"
          />
          <Text style={styles.helper}>
            Outstanding: ₹{Math.max(0, totalAmount - Number(paymentPaid || 0))}
          </Text>
        </View>
      )}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>₹{totalAmount}</Text>
      </View>

      <Pressable style={styles.button} onPress={savePurchase}>
        <Text style={styles.buttonText}>Save Purchase</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    maxWidth: 900,
    position: "relative",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: "#111827",
  },
  sectionTitle: {
    marginTop: 10,
    marginBottom: 8,
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  field: {
    marginBottom: 14,
    position: "relative",
    zIndex: 100,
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
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 12,
  },
  rowHeader: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  dateField: {
    minWidth: 180,
    alignSelf: "flex-start",
  },
  flex1: {
    flex: 1,
  },
  addBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  emptyItems: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 12,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 12,
    color: "#6b7280",
  },
  itemRow: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemLeft: {
    gap: 2,
  },
  itemName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  itemSub: {
    fontSize: 12,
    color: "#6b7280",
  },
  itemRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  itemAmount: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  removeText: {
    fontSize: 11,
    color: "#dc2626",
  },
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 6,
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 6,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 6,
    gap: 6,
    alignItems: "flex-start",
  },
  th: {
    flex: 1,
    fontSize: 11,
    color: "#6b7280",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  thItem: {
    flex: 3,
  },
  thDesc: {
    flex: 2,
  },
  cellItem: {
    flex: 3,
    position: "relative",
  },
  cellDesc: {
    flex: 2,
  },
  inputCell: {
    height: 36,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
  },
  amountCell: {
    flex: 1,
    alignItems: "flex-end",
    gap: 4,
    paddingTop: 6,
  },
  amountText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  paymentRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  tabs: {
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    padding: 10,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#2563eb",
  },
  tabText: {
    color: "#374151",
  },
  activeText: {
    color: "#fff",
    fontWeight: "600",
  },
  partialBox: {
    marginTop: 8,
  },
  payToggle: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
  },
  payToggleActive: {
    backgroundColor: "#2563eb",
  },
  payToggleText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },
  payToggleTextActive: {
    color: "#fff",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  totalValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  button: {
    marginTop: 20,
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
  inlineAdd: {
    marginTop: 6,
    padding: 10,
    borderRadius: 6,
    backgroundColor: "#f9fafb",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  inlineText: {
    fontSize: 12,
    color: "#6b7280",
  },
  inlineBtn: {
    marginTop: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#2563eb",
  },
  inlineBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
});
