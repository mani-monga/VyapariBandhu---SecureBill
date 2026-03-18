import { View, Text, Pressable, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function AutoFill({
  data,
  visible,
  activeIndex,
  onSelect,
  layout = 'dropdown',
}) {
  if (!visible || !data.length) return null;

  return (
    <View style={[layout === 'dropdown' && styles.dropdown, layout === "inline" && styles.inlinewrap,]}>
      {data.map((item, index) => (
        <Pressable
          key={`${item.type}-${item.id}`}
          onPress={() => onSelect(item)}
          style={[
            styles.item,
            index === activeIndex && styles.active,
            layout === "inline" && styles.inline,
          ]}
        >
          {layout === 'dropdown' && <MaterialIcons
            name={item.icon}
            size={20}
            color={index === activeIndex ? "#2563eb" : "#6b7280"}
            style={styles.icon}
          />}

          <View style={styles.textWrap}>
            <Text
              style={[
                styles.label,
                layout === "inline" && styles.inlineLabel,
                index === activeIndex && styles.activeText,
              ]}
            >
              {item.label}
            </Text>
            {layout === 'dropdown' && item.sub && <Text style={styles.sub}>{item.sub}</Text>}
          </View>

          {layout === 'dropdown' && <Text style={styles.type}>{item.type}</Text>}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dropdown: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 6,
    transform: [{ translateY: "100%" }],
    maxHeight: "100px",
    overflow: "scroll",
    zIndex: 99999999,
  },

  inlinewrap: {
    display: "flex",
    flexDirection: "row",
    gap: 2,
    backgroundColor: "transparent",
    transform: "none",
    width: "100%",
    overflow: "scroll",
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
  },

  inline: {
    padding: 2
  },

  active: {
    backgroundColor: "#eff6ff",
  },
  activeText: {
    color: "#1d4ed8",
  },
  icon: {
    width: 24,
    marginRight: 10,
  },
  textWrap: {
    flex: 1,
  },
  label: {
    fontWeight: "500",
  },

  inlineLabel: {
    fontSize: 12,
    color: "#6b7280",
    textDecorationLine: "underline",
  },
  sub: {
    fontSize: 12,
    color: "#6b7280",
  },
  type: {
    fontSize: 11,
    color: "#9ca3af",
  },
});
