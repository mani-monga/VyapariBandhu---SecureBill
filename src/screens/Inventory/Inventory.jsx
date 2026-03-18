import { View, StyleSheet } from "react-native";
import InventoryList from "./InventoryList";
import { useNav } from "../../state/navigationState";
import InventoryDetail from "./InventoryDetail";

export default function Inventory() {
  const { nav } = useNav();

  return (
    <View style={styles.container}>
      <InventoryList />
      {nav.selectedId && (
        <InventoryDetail productId={nav.selectedId} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
  },
});
