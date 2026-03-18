import { View, StyleSheet } from "react-native";
import Sidebar from "./Sidebar";
import { theme } from "../../../src/styles/theme";

export default function ScreenLayout({ children }) {
    return (
        <View style={styles.container}>
            <Sidebar />
            <View style={styles.content}>{children}</View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        flexDirection: "row",
        backgroundColor: theme.colors.bg,
    },
    content: {
        flex: 1,
        padding: 16,
    },
});
