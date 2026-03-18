import { View, StyleSheet } from "react-native";
import { useNav } from "../../state/navigationState";
import InvoicesList from "./InvoicesList";
import InvoiceDetail from "./InvoicesDetails";

export default function Invoices() {
  const { nav } = useNav();

  return (
    <View style={styles.container}>
      <InvoicesList />
      {nav.selectedId && (
        <InvoiceDetail invoiceId={nav.selectedId} />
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
