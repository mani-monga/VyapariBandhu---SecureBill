import { View, Text, Pressable, StyleSheet } from "react-native";
import { theme } from "../../../src/styles/theme";


const MENU = [
    "Dashboard",
    "Inventory",
    "Customers",
    "Invoices",
    "Reports",
];

export default function Sidebar() {
    return (
        <View style={styles.sidebar}>
            <Text style={styles.logo}>Billing</Text>

            {MENU.map(item => (
                <Pressable key={item} style={styles.menuItem}>
                    <Text style={styles.menuText}>{item}</Text>
                </Pressable>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    sidebar: {
        width: 220,
        backgroundColor: theme.colors.sidebar,
        padding: 16,
    },
    logo: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 24,
    },
    menuItem: {
        paddingVertical: 12,
    },
    menuText: {
        color: theme.colors.sidebarText,
        fontSize: 16,
    },
});
