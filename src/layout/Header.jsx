import { View, Pressable, Text, StyleSheet, Platform } from "react-native";
import UniversalSearch from "../common/UniversalSearch";
import { useNav } from "../state/navigationState";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../storage/db";


export default function Header() {
    const { setNav } = useNav();
    const company = useLiveQuery(() => db.company.get("c1"), [], {});
    const isMac =
        Platform.OS === "macos" ||
        Platform.OS === "ios" ||
        (Platform.OS === "web" &&
            typeof navigator !== "undefined" &&
            /Mac/.test(navigator.platform));
    const mod = isMac ? "Cmd" : "Ctrl";


    function ActionBtn({ id, label, shortcut }) {
        return (
            <Pressable style={styles.btn} onPress={() => {
                setNav({ screen: id, selectedId: null })
            }}>
                <Text style={styles.btnText}>{label}</Text>
                <Text style={styles.btnShortcut}>{shortcut}</Text>
            </Pressable>
        );
    }

    return (
        <View style={styles.header}>
            <View style={styles.brand}>
                <Text style={styles.brandTitle}>{company?.name || "SecureBill"}</Text>
                <Text style={styles.brandSub}>Billing & Inventory</Text>
            </View>

            <View style={styles.searchWrap}>
                <UniversalSearch />
            </View>

            <View style={styles.actions}>
                <ActionBtn id="addInvoice" label="+ Invoice" shortcut={`${mod}+N`} />
                <ActionBtn id="addPurchase" label="+ Purchase" shortcut={`${mod}+P`} />
                <ActionBtn id="addCustomer" label="+ Customer" shortcut={`${mod}+Shift+U`} />
                <ActionBtn id="addExpense" label="+ Spend" shortcut={`${mod}+Shift+E`} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 68,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderColor: "#e5e7eb",
        backgroundColor: "#fff",
        gap: 16,
    },
    brand: {
        minWidth: 220,
    },
    brandTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0f172a",
    },
    brandSub: {
        fontSize: 11,
        color: "#94a3b8",
        marginTop: 2,
    },
    searchWrap: {
        flex: 1,
    },
    actions: {
        flexDirection: "row",
        gap: 8,
    },
    btn: {
        backgroundColor: "#2563eb",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    btnText: { color: "#fff", fontWeight: "bold" },
    btnShortcut: {
        color: "#bfdbfe",
        fontSize: 10,
        fontWeight: "700",
    },
});
