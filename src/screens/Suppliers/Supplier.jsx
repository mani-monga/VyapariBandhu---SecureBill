import { View, StyleSheet } from "react-native";
import { useNav } from "../../state/navigationState";
import SupplierList from "./SupplierList";
import SupplierDetail from "./SupplierDetails";

export default function Suppliers() {
  const { nav } = useNav();

  return (
    <View style={styles.container}>
      <SupplierList />
      {nav.selectedId && <SupplierDetail supplierId={nav.selectedId} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
  },
});
