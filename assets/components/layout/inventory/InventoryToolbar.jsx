import { View, Text, Pressable, StyleSheet } from "react-native";
import AutoFill from "../../common/autofill";
import { theme } from "../../../../src/styles/theme";
import { useState } from "react";

export default function InventoryToolbar() {
    return (
        <View style={styles.bar}>
            <AutoFill
                placeholder="Search product name or category"
                value=""
                onChange={() => { }}
                searchFn={() => []}
                onSelect={() => { }}
            />

            <Pressable style={styles.addBtn} onPress={() => { setOpen(true) }}>
                <Text style={styles.addText}>+ Add Product</Text>
            </Pressable>

            {open && <AddInventorySidebar />}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
        width: 'calc(100% - 200px)',
    },
    addBtn: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 4,
    },
    addText: {
        color: "#fff",
        fontWeight: "bold",
    },
});
