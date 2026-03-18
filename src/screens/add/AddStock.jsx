import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import AutoFill from "../../common/AutoFill";
import { v4 as uuidv4 } from "uuid";
import { db } from "../../storage/db";

export default function AddStock() {
  const products = useLiveQuery(() => db.products.toArray(), []);

  const [mode, setMode] = useState("existing");

  const [openName, setOpenName] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);

  const [existingSelected, setExistingSelected] = useState(false);
  const [categorySelected, setCategorySelected] = useState(false);

  const [activeIndex, setActiveIndex] = useState(-1);

  const [item, setItem] = useState(getEmptyItem());

  function getEmptyItem() {
    return {
      productId: uuidv4(),
      name: "",
      category: "",
      rate: "",
      stock: "",
      qty: "",
    };
  }

  function reset() {
    setItem(getEmptyItem());
    setExistingSelected(false);
    setCategorySelected(false);
    setOpenName(false);
    setOpenCategory(false);
    setActiveIndex(-1);
  }

  /* ---------- RESULTS ---------- */
  const nameResults =
    mode === "existing" && item.name
      ? products
          ?.filter((p) =>
            p.name.toLowerCase().includes(item.name.toLowerCase())
          )
          .map((p) => ({
            id: p.productId,
            label: p.name,
            sub: p.category,
            rate: p.price,
            stock: p.stock,
            type: "Product",
            icon: "inventory-2",
          }))
      : [];

  const categoryResults =
    mode === "new" && item.category
      ? [...new Set(products?.map((p) => p.category))]
          .filter((c) => c.toLowerCase().includes(item.category.toLowerCase()))
          .map((c) => ({
            id: c,
            label: c,
            type: "Category",
            icon: "category",
          }))
      : [];

  /* ---------- KEYBOARD (same as UniversalSearch) ---------- */
  function handleKeyPress(e, results) {
    if (!results.length) return;

    if (e.nativeEvent.key === "ArrowDown") {
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    }

    if (e.nativeEvent.key === "ArrowUp") {
      setActiveIndex((i) => Math.max(i - 1, 0));
    }

    if (e.nativeEvent.key === "Enter" || e.nativeEvent.key === "Tab") {
      if (activeIndex >= 0) {
        mode === "existing"
          ? selectExisting(results[activeIndex])
          : selectCategory(results[activeIndex]);
      }
    }

    if (e.nativeEvent.key === "Escape") {
      setOpenName(false);
      setOpenCategory(false);
      setActiveIndex(-1);
    }
  }

  /* ---------- SELECT ---------- */
  function selectExisting(p) {
    setItem({
      productId: p.id,
      name: p.label,
      category: p.sub,
      rate: String(p.rate ?? ""),
      stock: String(p.stock ?? "0"),
      qty: "",
    });
    setExistingSelected(true);
    setOpenName(false);
    setActiveIndex(-1);
  }

  function selectCategory(c) {
    setItem((prev) => ({ ...prev, category: c.label }));
    setCategorySelected(true);
    setOpenCategory(false);
    setActiveIndex(-1);
  }

  /* ---------- SAVE ---------- */
  async function save() {
    if (mode === "existing") {
      await db.products.update(item.productId, {
        stock: Number(item.stock) + Number(item.qty),
        price: Number(item.rate),
      });
    } else {
      await db.products.add({
        productId: item.productId,
        name: item.name,
        category: item.category,
        price: Number(item.rate),
        stock: Number(item.qty),
      });
    }
    reset();
  }

  return (
    <View style={styles.container}>
      {/* TABS */}
      <View style={styles.tabs}>
        {["existing", "new"].map((t) => (
          <Pressable
            key={t}
            style={[styles.tab, mode === t && styles.activeTab]}
            onPress={() => {
              setMode(t);
              reset();
            }}
          >
            <Text style={mode === t ? styles.activeText : styles.tabText}>
              {t === "existing" ? "Existing" : "New"}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* NAME */}
      <View style={styles.field}>
        <Text style={styles.label}>Item</Text>
        <TextInput
          style={styles.input}
          value={item.name}
          placeholder={mode === "existing" ? "Search product" : "Enter name"}
          onChangeText={(text) => {
            setItem({ ...item, name: text });
            setExistingSelected(false);
            setOpenName(mode === "existing");
            setActiveIndex(-1);
          }}
          onFocus={() => {
            setOpenName(true);
            setActiveIndex(-1);
          }}
          onKeyPress={
            mode === "existing"
              ? (e) => handleKeyPress(e, nameResults)
              : undefined
          }
        />

        <AutoFill
          data={nameResults}
          visible={openName && nameResults.length > 0}
          activeIndex={activeIndex}
          onSelect={selectExisting}
        />

        {mode === "existing" && item.name && nameResults.length === 0 && (
          <Text style={styles.helper}>
            No product found. Switch to{" "}
            <Text style={styles.link} onPress={() => setMode("new")}>
              new
            </Text>{" "}
            to add.
          </Text>
        )}
      </View>

      {/* CATEGORY */}
      {mode === "new" && (
        <View style={styles.field}>
          <Text style={styles.label}>Category</Text>
          <TextInput
            style={styles.input}
            value={item.category}
            placeholder="Enter category"
            onChangeText={(text) => {
              setItem({ ...item, category: text });
              setCategorySelected(false);
              setOpenCategory(true);
              setActiveIndex(-1);
            }}
            onFocus={() => {
              if(!categorySelected) {
                setOpenCategory(true);
                setActiveIndex(-1);
              }
            }}
            onKeyPress={(e) => handleKeyPress(e, categoryResults)}
          />

          <AutoFill
            data={categoryResults}
            visible={openCategory && categoryResults.length > 0}
            activeIndex={activeIndex}
            onSelect={selectCategory}
            layout={categorySelected ? "inline" : "dropdown"}
          />

        {mode === "new" && item.category && categoryResults.length === 0 && (
          <Text style={styles.helper}>
            No category found. New category will be created.
          </Text>
        )}
        </View>
      )}

      {/* DETAILS */}
      {mode === "existing" && existingSelected && (
        <>
          <Field
            label="Rate"
            value={item.rate}
            onChange={(v) => setItem({ ...item, rate: v })}
          />
          <Field label="Current Stock" value={item.stock} disabled />
          <Field
            label="Add Qty"
            value={item.qty}
            onChange={(v) => setItem({ ...item, qty: v })}
          />
        </>
      )}

      {mode === "new" && categorySelected && (
        <>
          <Field
            label="Rate"
            value={item.rate}
            onChange={(v) => setItem({ ...item, rate: v })}
          />
          <Field
            label="Opening Stock"
            value={item.qty}
            onChange={(v) => setItem({ ...item, qty: v })}
          />
        </>
      )}

      {(existingSelected || categorySelected) && (
        <Pressable style={styles.button} onPress={save}>
          <Text style={styles.buttonText}>
            {mode === "existing" ? "Update Stock" : "Add Product"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function Field({ label, value, onChange, disabled }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        editable={!disabled}
        keyboardType="numeric"
        onChangeText={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, maxWidth: 420 },

  tabs: {
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 16,
  },

  tab: { flex: 1, padding: 10, alignItems: "center" },
  activeTab: { backgroundColor: "#2563eb" },
  tabText: { color: "#374151" },
  activeText: { color: "#fff", fontWeight: "600" },

  field: { marginBottom: 14, position: "relative" },
  label: {
    fontSize: 12,
    marginBottom: 4,
    color: "#6b7280",
  },

  input: {
    height: 40,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },

  link: {
    color: "#2563eb",
    textDecorationLine: "underline",
  },

  button: {
    marginTop: 10,
    height: 44,
    borderRadius: 8,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: { color: "#fff", fontWeight: "600" },

  helper: {
    marginTop: 4,
    fontSize: 12,
    color: "#9ca3af",
  },
});
