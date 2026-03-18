import { View, Text, StyleSheet } from "react-native";

export default function ActionPanel() {
  return (
    <View style={styles.panel}>
      <Text>Action Panel (Stock / Invoice / Purchase)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    right: 0,
    top: 56,
    bottom: 0,
    width: 380,
    backgroundColor: "#fff",
    borderLeftWidth: 1,
    borderColor: "#e5e7eb",
    display: "none", // toggle later
  },
});
