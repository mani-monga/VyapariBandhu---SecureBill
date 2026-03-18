// Create sidebar to add product to the inventory
import { View, Text, StyleSheet } from "react-native";

export default function AddInventorySidebar() {
    return (
        <View style={styles.sidebar}>
            <Text style={styles.title}>Add Product</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    sidebar: {
        width: 220,
        backgroundColor: theme.colors.sidebar,
        padding: 16,
    },
    title: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 24,
    },
});
