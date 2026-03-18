import { View, StyleSheet, ScrollView, Animated } from "react-native";
import Header from "./Header";
import Sidebar from "./Sidebar";
import ActionPanel from "./ActionPanel";
import { useNav } from "../state/navigationState";
import useKeybinds from "../hooks/useKeyBinds";
import { useEffect, useRef } from "react";

import Dashboard from "../screens/Dashboard";
import Inventory from "../screens/Inventory/Inventory";
import Customers from "../screens/Customers/Customer";
import Invoices from "../screens/Invoices/Invoice";
import Purchases from "../screens/Purchases/Purchases";
import Suppliers from "../screens/Suppliers/Supplier";
import Settings from "../screens/Settings/Settings";
import Daybook from "../screens/Daybook/Daybook";
import AddStock from "../screens/add/AddStock";
import AddInvoice from "../screens/add/AddInvoice";
import AddPurchase from "../screens/add/AddPurchase";
import AddCustomer from "../screens/add/AddCustomer";
import AddExpense from "../screens/add/AddExpense";

export default function AppShell() {
    const { nav, setNav } = useNav();
    const fade = useRef(new Animated.Value(1)).current;
    const scale = useRef(new Animated.Value(1)).current;

    useKeybinds({
        invoice: () => setNav({ screen: "addInvoice", selectedId: null }),
        purchase: () => setNav({ screen: "addPurchase", selectedId: null }),
        customer: () => setNav({ screen: "addCustomer", selectedId: null }),
        expense: () => setNav({ screen: "addExpense", selectedId: null }),
        dashboard: () => setNav({ screen: "dashboard", selectedId: null }),
        inventory: () => setNav({ screen: "inventory", selectedId: null }),
        customers: () => setNav({ screen: "customers", selectedId: null }),
        suppliers: () => setNav({ screen: "suppliers", selectedId: null }),
        purchases: () => setNav({ screen: "purchases", selectedId: null }),
        sales: () => setNav({ screen: "invoices", selectedId: null }),
    });

    useEffect(() => {
        fade.setValue(0);
        scale.setValue(0.98);
        Animated.parallel([
            Animated.timing(fade, {
                toValue: 1,
                duration: 180,
                useNativeDriver: true,
            }),
            Animated.timing(scale, {
                toValue: 1,
                duration: 180,
                useNativeDriver: true,
            }),
        ]).start();
    }, [nav.screen]);



    function renderContent() {
        switch (nav.screen) {
            case "inventory":
                return <Inventory />;
            case "customers":
                return <Customers />;
            case "invoices":
                return <Invoices />;
            case "suppliers":
                return <Suppliers />;
            case "purchases":
                return <Purchases />;
            case "daybook":
                return <Daybook />;
            case "settings":
                return <Settings />;
            case "addStock":
                return <AddStock />;
            case "addInvoice":
                return <AddInvoice />;
            case "addPurchase":
                return <AddPurchase />;
            case "addCustomer":
                return <AddCustomer />;
            case "addExpense":
                return <AddExpense />;
            case "dashboard":
            default:
                return <Dashboard />;
        }
    }

    return (
        <View style={styles.root}>
            {/* Top Header */}
            <Header />

            {/* Main Body */}
            <View style={styles.body}>
                {/* Left Sidebar */}
                <Sidebar />

                {/* Active Screen */}
                <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
                    <Animated.View style={{ opacity: fade, transform: [{ scale }] }}>
                        {renderContent()}
                    </Animated.View>
                </ScrollView>
            </View>

            {/* Right Action Panel (create/edit only) */}
            <ActionPanel />
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: "#f5f7fb",
        fontFamily: "OpenSans_400Regular",
    },
    body: {
        flex: 1,
        flexDirection: "row",
        zIndex: -1,
    },
    content: {
        flex: 1,
        overflow: "hidden",
    },
    contentInner: {
        flexGrow: 1,
    },
});
