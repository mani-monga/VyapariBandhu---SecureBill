import { View, Text, StyleSheet } from "react-native";
import { theme } from "../../../../src/styles/theme";

export default function InventoryList() {
    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.col}>Name</Text>
                <Text style={styles.col}>Category</Text>
                <Text style={styles.col}>Stock</Text>
                <Text style={styles.col}>Rate</Text>
            </View>

            {/* rows go here */}
            <Text style={styles.empty}>No products yet</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: 6,
        padding: 12,
        flex: 1,
    },
    header: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderColor: theme.colors.border,
        paddingBottom: 8,
    },
    col: {
        flex: 1,
        fontWeight: "bold",
    },
    empty: {
        padding: 16,
        color: "#666",
    },
});
