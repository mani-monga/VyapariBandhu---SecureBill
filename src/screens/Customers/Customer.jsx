import { View, StyleSheet } from "react-native";
import { useNav } from "../../state/navigationState";
import CustomersList from "./CustomerList";
import CustomerDetail from "./CustomerDetails";

export default function Customers() {
  const { nav } = useNav();

  return (
    <View style={styles.container}>
      <CustomersList />
      {nav.selectedId && (
        <CustomerDetail customerId={nav.selectedId} />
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
