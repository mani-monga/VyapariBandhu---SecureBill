import { View, StyleSheet } from "react-native";
import ScreenLayout from "../Screenlayout";
import InventoryToolbar from "./InventoryToolbar";
import InventoryList from "./InventoryList";

export default function InventoryScreen() {
  return (
    <ScreenLayout>
      <View style={styles.container}>
        <InventoryToolbar />
        <InventoryList />
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '100%',
  },
});
