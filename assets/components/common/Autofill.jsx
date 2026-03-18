import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from "react-native";

export default function AutoFill({
  value,
  onChange,
  onSelect,
  searchFn,
  renderItem,
  placeholder = "Search...",
}) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!value) {
      setItems([]);
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    Promise.resolve(searchFn(value)).then(result => {
      setItems(result || []);
      setOpen(true);
      setActiveIndex(-1);
    });
  }, [value]);

  function handleKeyPress(e) {
    if (!open || items.length === 0) return;

    switch (e.nativeEvent.key) {
      case "ArrowDown":
        e.preventDefault?.();
        setActiveIndex(i =>
          i < items.length - 1 ? i + 1 : 0
        );
        break;

      case "ArrowUp":
        e.preventDefault?.();
        setActiveIndex(i =>
          i > 0 ? i - 1 : items.length - 1
        );
        break;

      case "Enter":
        if (activeIndex >= 0) {
          onSelect(items[activeIndex]);
          setOpen(false);
          setActiveIndex(-1);
        }
        break;

      case "Escape":
        setOpen(false);
        setActiveIndex(-1);
        break;
    }
  }

  return (
    <View style={styles.wrapper}>
      <TextInput
        ref={inputRef}
        value={value}
        placeholder={placeholder}
        onChangeText={onChange}
        onKeyPress={handleKeyPress}
        style={styles.input}
      />

      {open && items.length > 0 && (
        <View style={styles.dropdown}>
          {items.map((item, index) => {
            const isActive = index === activeIndex;

            return (
              <Pressable
                key={item.id ?? index}
                onPress={() => {
                  onSelect(item);
                  setOpen(false);
                  setActiveIndex(-1);
                }}
                style={[
                  styles.item,
                  isActive && styles.activeItem,
                ]}
              >
                {renderItem ? (
                  renderItem(item, isActive)
                ) : (
                  <Text
                    style={[
                      styles.text,
                      isActive && styles.activeText,
                    ]}
                  >
                    {item.name}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    width: '70%',
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 4,
    backgroundColor: "#fff",
  },

  dropdown: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    zIndex: 1000,
  },

  item: {
    padding: 10,
  },

  activeItem: {
    backgroundColor: "#e6f0ff",
  },

  text: {
    color: "#000",
  },

  activeText: {
    fontWeight: "bold",
  },
});
