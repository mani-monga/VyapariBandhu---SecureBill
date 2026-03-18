import { View, TextInput, StyleSheet } from "react-native";
import { useEffect, useState, useRef } from "react";
import AutoFill from "./AutoFill";
import { useNav } from "../state/navigationState";
import { universalSearch } from "../storage/universalSearch";

export default function UniversalSearch() {
  const { setNav } = useNav();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    let active = true;

    (async () => {
      const res = await universalSearch(query);
      if (active) {
        setResults(res);
        setActiveIndex(-1);
      }
    })();

    return () => (active = false);
  }, [query]);

  function handleSelect(item) {
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);

    if (item.type === "Product") {
      setNav({ screen: "inventory", selectedId: item.id });
    }
    if (item.type === "Customer") {
      setNav({ screen: "customers", selectedId: item.id });
    }
    if (item.type === "Invoice") {
      setNav({ screen: "invoices", selectedId: item.id });
    }
    if (item.type === "Supplier") {
      setNav({ screen: "suppliers", selectedId: item.id });
    }
  }

  function handleKeyPress(e) {
    if (!open) return;

    if (e.nativeEvent.key === "ArrowDown") {
      setActiveIndex(i =>
        Math.min(i + 1, results.length - 1)
      );
    }

    if (e.nativeEvent.key === "ArrowUp") {
      setActiveIndex(i =>
        Math.max(i - 1, 0)
      );
    }

    if (e.nativeEvent.key === "Enter" || e.nativeEvent.key === "Tab") {
      if (activeIndex >= 0) {
        handleSelect(results[activeIndex]);
      }
    }

    if (e.nativeEvent.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleFocus() {
    setOpen(true);
    setActiveIndex(-1);
  }

  return (
    <View style={styles.wrapper}>
      <TextInput
        ref={inputRef}
        value={query}
        onChangeText={t => {
          setQuery(t);
          setOpen(true);
        }}
        onFocus={handleFocus}
        onKeyPress={handleKeyPress}
        onBlur={() => {
          setOpen(false);
          setActiveIndex(-1);
        }}
        placeholder="Search product, customer, invoice…"
        style={styles.input}
      />

      <AutoFill
        data={results}
        visible={open}
        activeIndex={activeIndex}
        onSelect={handleSelect}
        onClose={() => setOpen(false)}
        dropdown={true}
      />
    </View>
  );
}

// UniversalSearch.jsx (styles)
const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    flex: 1,
    maxWidth: "100%",
  },

  input: {
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#111827",

    // web / desktop polish
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
});
