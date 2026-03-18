import { View, StyleSheet } from "react-native";
import { useNav } from "../../state/navigationState";
import PurchasesList from "./PurchaseList";
import PurchaseDetail from "./PurchaseDetails";

export default function Purchases() {
  const { nav } = useNav();

  return (
    <View style={styles.container}>
      <PurchasesList />
      {nav.selectedId && (
        <PurchaseDetail purchaseId={nav.selectedId} />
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
