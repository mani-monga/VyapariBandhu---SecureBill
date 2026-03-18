import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useLiveQuery } from "dexie-react-hooks";
import { NavigationProvider } from "./src/state/navigationState";
import AppShell from "./src/layout/AppShell";
import { seedDB } from "./src/storage/seed";
import { db } from "./src/storage/db";

import { useFonts } from "expo-font";
import {
  SourceSans3_400Regular,
  SourceSans3_600SemiBold,
  SourceSans3_700Bold,
} from "@expo-google-fonts/source-sans-3";

export default function App() {
  useEffect(() => {
    seedDB();
  }, []);
  
  const [fontsLoaded] = useFonts({
    SourceSans3_400Regular,
    SourceSans3_600SemiBold,
    SourceSans3_700Bold,
  });
  const company = useLiveQuery(() => db.company.get("c1"), []);

  const [forceReady, setForceReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setForceReady(true), 2000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const style = document.createElement("style");
    style.innerHTML = `
      @media print {
        body * { visibility: hidden !important; }
        #print-area, #print-area * { visibility: visible !important; }
        #print-area { position: absolute; left: 0; top: 0; width: 100%; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Show a lightweight loading screen while fonts load (max 2s)
  if (!fontsLoaded && !forceReady) {
    return (
      <View style={styles.loader}>
        <Text style={styles.loaderTitle}>{company?.name || "SecureBill"}</Text>
        <Text style={styles.loaderSub}>Welcome</Text>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <NavigationProvider>
      <AppShell />
    </NavigationProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#f5f7fb",
  },
  loaderTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0f172a",
  },
  loaderSub: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 8,
  },
});
