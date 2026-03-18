import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import AutoFill from "../../common/AutoFill";
import { db } from "../../storage/db";
import { createInvoice, generateInvoiceId } from "../../storage/invoices.service";
import { addCustomer } from "../../storage/customer.service";
import { printNodeById } from "../../common/print";
import { useNav } from "../../state/navigationState";

export default function AddInvoice() {
    const { setNav } = useNav();
    const [invoiceId, setInvoiceId] = useState("");
    const [customerId, setCustomerId] = useState("");
    const [customerName, setCustomerName] = useState("");
    const [customerQuery, setCustomerQuery] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");
    const customerInputRef = useRef(null);
    const [openCustomerField, setOpenCustomerField] = useState(false);
    const customers = useLiveQuery(() => db.customers.toArray(), []);
    const [activeCustomerIndex, setActiveCustomerIndex] = useState(-1);

    const products = useLiveQuery(() => db.products.toArray(), []);
    const rowRefs = useRef([]);
    const paymentTypeRef = useRef(null);
    const [openRow, setOpenRow] = useState(-1);
    const [activeProductIndex, setActiveProductIndex] = useState(-1);
    const [rows, setRows] = useState([createRow()]);

    const [paymentStatus, setPaymentStatus] = useState("Paid");
    const [paymentType, setPaymentType] = useState("cash");
    const [paymentReceived, setPaymentReceived] = useState("");
    const [highlightItems, setHighlightItems] = useState(false);
    const [billDate, setBillDate] = useState(new Date().toISOString().slice(0, 10));
    const company = useLiveQuery(() => db.company.get("c1"), []);
    const paymentTypes = company?.paymentTypes || ["cash", "upi", "bank"];

    function createRow() {
        return {
            productId: "",
            name: "",
            desc: "",
            qty: "",
            rate: "",
            maxQty: 0,
        };
    }

    useEffect(() => {
        async function initInvoice() {
            const id = await generateInvoiceId();
            setInvoiceId(id);
        }

        initInvoice();
    }, []);

    useEffect(() => {
        if (!customerId && customerInputRef.current) {
            setTimeout(() => customerInputRef.current?.focus?.(), 0);
        }
    }, [customerId]);

    useEffect(() => {
        if (!customerId) return;
        setTimeout(() => {
            rowRefs.current[0]?.name?.focus?.();
        }, 0);
    }, [customerId]);

    useEffect(() => {
        if (!highlightItems) return;
        const t = setTimeout(() => setHighlightItems(false), 1200);
        return () => clearTimeout(t);
    }, [highlightItems]);




    /* ---------------- NAME RESULTS ---------------- */
    const nameResults =
        customerQuery && customers
            ? customers
                .filter(c =>
                    c.name.toLowerCase().includes(customerQuery.toLowerCase())
                )
                .map(c => ({
                    id: c.customerId,
                    label: c.name,
                    sub: c.phone,
                    type: "Customer",
                    icon: "person",
                }))
            : [];

    const productResults = useMemo(() => {
        const q = rows[openRow]?.name || "";
        if (!q || !products) return [];
        return products
            .filter(p =>
                p.name.toLowerCase().includes(q.toLowerCase())
            )
            .map(p => ({
                id: p.productId,
                label: p.name,
                sub: p.category,
                rate: p.price,
                stock: p.stock,
                type: "Product",
                icon: "inventory-2",
            }));
    }, [rows, openRow, products]);

    /* ---------------- KEYBOARD HANDLER ---------------- */
    function handleKeyPress(e, results, closeFn, setIndex, activeIndex, onSelect) {
        if (!results.length) return;

        if (e.nativeEvent.key === "ArrowDown") {
            setIndex(i => Math.min(i + 1, results.length - 1));
        }

        if (e.nativeEvent.key === "ArrowUp") {
            setIndex(i => Math.max(i - 1, 0));
        }

        if (
            e.nativeEvent.key === "Enter"
        ) {
            const idx = activeIndex >= 0 ? activeIndex : 0;
            onSelect(results[idx]);
        }

        if (e.nativeEvent.key === "Escape") {
            closeFn();
            setIndex(-1);
        }
    }

    /* ---------------- SELECT PRODUCT ---------------- */
    function handleSelect(customer) {
        setCustomerId(customer.id);
        setCustomerName(customer.label);

        setCustomerQuery(customer.label);
        setOpenCustomerField(false);
        setActiveCustomerIndex(-1);
        setHighlightItems(true);
    }

    function updateRow(index, patch) {
        setRows(prev => {
            const next = [...prev];
            next[index] = { ...next[index], ...patch };
            return next;
        });
    }

    function selectProduct(product) {
        if (openRow < 0) return;
        updateRow(openRow, {
            productId: product.id,
            name: product.label,
            rate: String(product.rate ?? ""),
            maxQty: Number(product.stock ?? 0),
        });
        setActiveProductIndex(-1);
        setOpenRow(-1);
    }

    function addRow() {
        setRows(prev => {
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
        setRows(prev => {
            const filtered = prev.filter(
                r => r.name || r.desc || r.qty || r.rate
            );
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
            const isEmpty = !row?.name && !row?.qty && !row?.rate && !row?.desc;
            if (isEmpty) {
                paymentTypeRef.current?.focus?.();
                return;
            }
            const isComplete = row?.productId && row?.qty && row?.rate;
            if (isComplete) {
                if (rows[rowIndex + 1]) {
                    rowRefs.current[rowIndex + 1]?.name?.focus?.();
                } else {
                    addRow();
                }
            } else {
                paymentTypeRef.current?.focus?.();
            }
        }
    }

    function removeRow(index) {
        setRows(prev => prev.filter((_, i) => i !== index));
    }

    const totalAmount = rows.reduce((sum, item) => {
        const qty = Number(item.qty) || 0;
        const rate = Number(item.rate) || 0;
        return sum + qty * rate;
    }, 0);

    /* ---------------- SAVE STOCK ---------------- */
    async function handleAddInvoice(shouldPrint = false) {
        try {
            const items = rows
                .filter(r => r.productId && r.qty && r.rate)
                .map(r => ({
                    productId: r.productId,
                    name: r.name,
                    description: r.desc,
                    qty: Number(r.qty),
                    rate: Number(r.rate),
                }));

            if (!customerId || !items.length) return;

            const received =
                paymentStatus === "Paid"
                    ? totalAmount
                    : paymentStatus === "Partial"
                    ? Number(paymentReceived || 0)
                    : 0;
            const balance = Math.max(0, totalAmount - received);

            const newId = await createInvoice({
                customerId,
                items,
                totalAmount,
                paymentStatus,
                paymentType: paymentStatus === "Unpaid" ? "Unpaid" : paymentType,
                paymentReceived: received,
                balance,
                date: billDate,
            });
            if (shouldPrint) {
                setNav({ screen: "invoices", selectedId: newId });
                setTimeout(() => {
                    if (typeof window !== "undefined" && window.print) {
                        printNodeById("print-area");
                    }
                }, 600);
            }

            setCustomerId("");
            setCustomerName("");
            setCustomerQuery("");
            setCustomerPhone("");
            setRows([createRow()]);
            setPaymentStatus("Paid");
            setPaymentType("cash");
            setPaymentReceived("");
            setBillDate(new Date().toISOString().slice(0, 10));

            const id = await generateInvoiceId();
            setInvoiceId(id);

            setOpenCustomerField(false);
            setActiveCustomerIndex(-1);
        } catch (err) {
            console.error(err.message);
        }
    }


    return (
        <View style={styles.container}>
            <Text style={styles.title}>Invoice Voucher {invoiceId}</Text>

            <View style={styles.columns}>
                {/* Left: Form */}
                <View style={styles.leftCol}>
                    <View style={styles.rowHeader}>
                        {/* Customer NAME */}
                        <View style={[styles.field, styles.flex1]}>
                            <Text style={styles.label}>Customer Name</Text>
                            <TextInput
                                style={styles.input}
                                value={customerQuery}
                                placeholder="Search by name"
                                ref={customerInputRef}
                                onChangeText={text => {
                                    setCustomerQuery(text);
                                    setOpenCustomerField(true);
                                    setActiveCustomerIndex(-1);
                                }}
                                onKeyPress={e =>
                                    handleKeyPress(e, nameResults, () =>
                                        setOpenCustomerField(false),
                                        setActiveCustomerIndex,
                                        activeCustomerIndex,
                                        handleSelect
                                    )
                                }
                                onBlur={() => {
                                    setOpenCustomerField(false);
                                    setActiveCustomerIndex(-1);
                                }}
                            />
                            <AutoFill
                                data={nameResults}
                                visible={openCustomerField}
                                activeIndex={activeCustomerIndex}
                                onSelect={handleSelect}
                            />
                            {customerQuery && nameResults.length === 0 && (
                                <View style={styles.inlineAdd}>
                                    <Text style={styles.inlineText}>
                                        No customer found.
                                    </Text>
                                    <Pressable
                                        style={styles.inlineBtn}
                                        onPress={async () => {
                                            const id = await addCustomer({
                                                name: customerQuery.trim(),
                                                phone: customerPhone.trim(),
                                                address: "",
                                            });
                                            handleSelect({
                                                id,
                                                label: customerQuery.trim(),
                                            });
                                        }}
                                    >
                                        <Text style={styles.inlineBtnText}>
                                            Add "{customerQuery.trim()}"
                                        </Text>
                                    </Pressable>
                                    <View style={styles.phoneRow}>
                                        <Text style={styles.label}>Phone</Text>
                                        <TextInput
                                            style={styles.input}
                                            value={customerPhone}
                                            onChangeText={setCustomerPhone}
                                            placeholder="Phone number"
                                            keyboardType="numeric"
                                        />
                                    </View>
                                </View>
                            )}
                        </View>
                        <View style={[styles.field, styles.dateField]}>
                            <Text style={styles.label}>Invoice Date</Text>
                            <TextInput
                                style={styles.input}
                                value={billDate}
                                onChangeText={setBillDate}
                                placeholder="YYYY-MM-DD"
                                type="date"
                            />
                        </View>
                    </View>

                    {/* Items */}
                    {customerId ? (
                        <>
                            <Text style={styles.sectionTitle}>Items</Text>

                            <View style={[styles.itemsBox, highlightItems && styles.itemsBoxActive]}>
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
                                            ref={el => {
                                                rowRefs.current[idx] = rowRefs.current[idx] || {};
                                                rowRefs.current[idx].name = el;
                                            }}
                                            style={styles.inputCell}
                                            value={row.name}
                                            placeholder="Item"
                                            onFocus={() => {
                                                setOpenRow(idx);
                                                setActiveProductIndex(-1);
                                                setHighlightItems(true);
                                            }}
                                            onChangeText={text => {
                                                updateRow(idx, { name: text, productId: "" });
                                                setOpenRow(idx);
                                                setActiveProductIndex(-1);
                                            }}
                                            onKeyPress={e => {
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
                                        onChangeText={text => updateRow(idx, { desc: text })}
                                        ref={el => {
                                            rowRefs.current[idx] = rowRefs.current[idx] || {};
                                            rowRefs.current[idx].desc = el;
                                        }}
                                        onKeyPress={e => {
                                            if (e.nativeEvent.key === "Enter") {
                                                focusNext(idx, "desc");
                                            }
                                        }}
                                        onBlur={pruneEmptyRows}
                                    />
                                    <TextInput
                                        style={styles.inputCell}
                                        value={String(row.qty)}
                                        keyboardType="numeric"
                                        onChangeText={v => {
                                            const next = v.replace(/[^0-9]/g, "");
                                            const num = Number(next);
                                            if (row.maxQty && num > row.maxQty) {
                                                updateRow(idx, { qty: String(row.maxQty) });
                                                return;
                                            }
                                            updateRow(idx, { qty: next });
                                        }}
                                        ref={el => {
                                            rowRefs.current[idx] = rowRefs.current[idx] || {};
                                            rowRefs.current[idx].qty = el;
                                        }}
                                        onKeyPress={e => {
                                            if (e.nativeEvent.key === "Enter") {
                                                focusNext(idx, "qty");
                                            }
                                        }}
                                        onBlur={pruneEmptyRows}
                                    />
                                    <TextInput
                                        style={styles.inputCell}
                                        value={String(row.rate)}
                                        keyboardType="numeric"
                                        onChangeText={v => updateRow(idx, { rate: v })}
                                        ref={el => {
                                            rowRefs.current[idx] = rowRefs.current[idx] || {};
                                            rowRefs.current[idx].rate = el;
                                        }}
                                        onKeyPress={e => {
                                            if (e.nativeEvent.key === "Enter") {
                                                focusNext(idx, "rate");
                                            }
                                        }}
                                        onBlur={pruneEmptyRows}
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
                            </View>

                        </>
                    ) : (
                        <View style={styles.notice}>
                            <Text style={styles.noticeTitle}>Select a customer</Text>
                            <Text style={styles.noticeText}>
                                Items and payment will appear after you pick a customer.
                            </Text>
                        </View>
                    )}
                </View>

                {/* Right: Bill Preview */}
                <View style={styles.rightCol}>
                    <View style={styles.billCard} nativeID="print-area">
                        <Text style={styles.billTitle}>Invoice Preview</Text>
                        <Text style={styles.billMeta}>Invoice: {invoiceId}</Text>
                        <Text style={styles.billMeta}>
                            Customer: {customerName || "—"}
                        </Text>
                        <View style={styles.billDivider} />

                        <View style={[styles.billRow, styles.billHeader]}>
                            <Text style={[styles.billCell, styles.billFlex2]}>Item</Text>
                            <Text style={styles.billCell}>Qty</Text>
                            <Text style={styles.billCell}>Rate</Text>
                            <Text style={[styles.billCell, styles.billRight]}>Amt</Text>
                        </View>

                        {!rows.length && (
                            <Text style={styles.billEmpty}>No items yet</Text>
                        )}

                        {rows.map((item, idx) => (
                            <View key={`bill-${item.productId}-${idx}`} style={styles.billRow}>
                                <Text style={[styles.billCell, styles.billFlex2]}>
                                    {item.name}
                                    {item.desc ? (
                                        <Text style={styles.billDesc}>  {item.desc}</Text>
                                    ) : null}
                                </Text>
                                <Text style={styles.billCell}>{item.qty}</Text>
                                <Text style={styles.billCell}>₹{item.rate}</Text>
                                <Text style={[styles.billCell, styles.billRight]}>
                                    ₹{item.qty * item.rate}
                                </Text>
                            </View>
                        ))}

                        <View style={styles.billDivider} />
                        <View style={styles.billTotalRow}>
                            <Text style={styles.billTotalLabel}>Total</Text>
                            <Text style={styles.billTotalValue}>₹{totalAmount}</Text>
                        </View>
                    </View>
                    {/* Payment + CTA below preview */}
                    <View style={styles.paymentPanel}>
                        <Text style={styles.sectionTitle}>Payment</Text>
                        <View style={styles.tabs}>
                            {["Paid", "Partial", "Unpaid"].map(s => (
                                <Pressable
                                    key={s}
                                    style={[
                                        styles.tab,
                                        paymentStatus === s && styles.activeTab,
                                    ]}
                                    onPress={() => {
                                        setPaymentStatus(s);
                                        if (s === "Unpaid") setPaymentType("Unpaid");
                                        if (s === "Paid") setPaymentReceived("");
                                    }}
                                >
                                    <Text
                                        style={
                                            paymentStatus === s
                                                ? styles.activeText
                                                : styles.tabText
                                        }
                                    >
                                        {s}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                        {paymentStatus !== "Unpaid" && (
                            <>
                                <View style={styles.typeChips}>
                                    {paymentTypes.map(t => (
                                        <Pressable
                                            key={t}
                                            style={[
                                                styles.typeChip,
                                                paymentType === t && styles.typeChipActive,
                                            ]}
                                            onPress={() => setPaymentType(t)}
                                        >
                                            <Text
                                                style={[
                                                    styles.typeChipText,
                                                    paymentType === t && styles.typeChipTextActive,
                                                ]}
                                            >
                                                {t}
                                            </Text>
                                        </Pressable>
                                    ))}
                                </View>
                                <View style={styles.field}>
                                    <Text style={styles.label}>Payment Type</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={paymentType}
                                        onChangeText={setPaymentType}
                                        placeholder="cash / upi / bank"
                                        ref={paymentTypeRef}
                                        onKeyPress={e => {
                                            if (e.nativeEvent.key === "Enter") {
                                                handleAddInvoice();
                                            }
                                        }}
                                    />
                                </View>
                            </>
                        )}
                        {paymentStatus === "Partial" && (
                            <View style={styles.field}>
                                <Text style={styles.label}>Amount Received</Text>
                                <TextInput
                                    style={styles.input}
                                    value={paymentReceived}
                                    keyboardType="numeric"
                                    onChangeText={setPaymentReceived}
                                    placeholder="0"
                                />
                                <Text style={styles.helper}>
                                    Outstanding: ₹{Math.max(0, totalAmount - Number(paymentReceived || 0))}
                                </Text>
                            </View>
                        )}
                        <View style={styles.ctaCol}>
                            <Pressable style={styles.button} onPress={() => handleAddInvoice(true)}>
                                <Text style={styles.buttonText}>Save & Print</Text>
                            </Pressable>
                            <Pressable style={[styles.button, styles.ghostBtn]} onPress={() => handleAddInvoice(false)}>
                                <Text style={[styles.buttonText, styles.ghostText]}>Save</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        maxWidth: "100%",
        position: "relative", // 🔥 REQUIRED
        zIndex: 1,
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
        position: "relative", // 🔥 REQUIRED
        zIndex: 100,
    },
    label: {
        fontSize: 12,
        color: "#6b7280",
        marginBottom: 4,
    },
    helper: {
        marginTop: 4,
        fontSize: 11,
        color: "#9ca3af",
    },
    input: {
        height: 40,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 6,
        paddingHorizontal: 10,
        backgroundColor: "#fff",
        zIndex: 100,
    },
    columns: {
        flexDirection: "row",
        gap: 16,
        alignItems: "flex-start",
    },
    leftCol: {
        flex: 1,
        minWidth: 680,
    },
    rightCol: {
        width: 460,
    },
    notice: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 8,
        padding: 12,
    },
    noticeTitle: {
        fontSize: 14,
        fontWeight: "600",
        color: "#111827",
    },
    noticeText: {
        marginTop: 4,
        fontSize: 12,
        color: "#6b7280",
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
    phoneRow: {
        marginTop: 8,
    },
    itemsBox: {
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        backgroundColor: "#fff",
    },
    itemsBoxActive: {
        borderColor: "#2563eb",
        boxShadow: "0 0 0 3px rgba(37, 99, 235, 0.2)",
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
    billCard: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 10,
        padding: 14,
        position: "sticky",
        top: 12,
    },
    billTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 4,
    },
    billMeta: {
        fontSize: 12,
        color: "#6b7280",
    },
    billMetaRow: {
        marginTop: 6,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    billDivider: {
        height: 1,
        backgroundColor: "#e5e7eb",
        marginVertical: 10,
    },
    billRow: {
        flexDirection: "row",
        paddingVertical: 6,
    },
    billHeader: {
        backgroundColor: "#f9fafb",
        borderRadius: 6,
        paddingHorizontal: 6,
    },
    billCell: {
        flex: 1,
        fontSize: 12,
        color: "#111827",
    },
    billDesc: {
        fontSize: 11,
        color: "#6b7280",
    },
    billFlex2: {
        flex: 2,
    },
    billRight: {
        textAlign: "right",
    },
    billEmpty: {
        fontSize: 12,
        color: "#9ca3af",
        paddingVertical: 6,
    },
    billTotalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    billTotalLabel: {
        fontSize: 14,
        fontWeight: "700",
    },
    billTotalValue: {
        fontSize: 14,
        fontWeight: "700",
    },
    paymentPanel: {
        marginTop: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 10,
        backgroundColor: "#fff",
    },
    ctaCol: {
        flexDirection: "column",
        gap: 8,
        marginTop: 10,
    },
    ghostBtn: {
        backgroundColor: "#eef2ff",
    },
    ghostText: {
        color: "#1d4ed8",
    },
    typeChips: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        marginBottom: 8,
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
});
