import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRef, useState } from "react";
import {
  resetInventory,
  resetSales,
  resetPurchases,
  resetTransactionsAll,
  resetSoft,
  resetAll,
} from "../../storage/reset.service";
import {
  gatherTallyBackup,
  restoreTallyBackup,
} from "../../storage/backup.service";

export default function DataSettings() {
  const [pending, setPending] = useState(null);
  const [status, setStatus] = useState("");
  const [backupStatus, setBackupStatus] = useState("");
  const fileInputRef = useRef(null);
  const isWeb =
    typeof document !== "undefined" &&
    typeof window !== "undefined" &&
    Boolean(document.createElement);

  async function runAction(fn) {
    try {
      await fn();
      setStatus("Done.");
    } catch (e) {
      console.error(e);
      setStatus("Failed. Check console.");
    }
  }

  async function handleExportBackup() {
    setBackupStatus("Preparing Tally backup...");
    try {
      const payload = await gatherTallyBackup();
      if (
        typeof document === "undefined" ||
        typeof window === "undefined" ||
        !document.createElement
      ) {
        console.log("Tally backup payload", payload);
        setBackupStatus("Backup logged in console (non-web target).");
        return;
      }

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const fileName = `securebill-tally-${new Date()
        .toISOString()
        .replace(/[:.]/g, "-")}.json`;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      setBackupStatus("Tally backup downloaded.");
    } catch (e) {
      console.error(e);
      setBackupStatus("Failed to prepare backup.");
    }
  }

  async function handleImportBackup(event) {
    const file = event.target?.files?.[0];
    if (!file) return;
    setBackupStatus("Importing backup...");
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await restoreTallyBackup(data);
      setBackupStatus("Backup restored.");
    } catch (e) {
      console.error(e);
      setBackupStatus("Failed to restore backup.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Data Reset</Text>
      <Text style={styles.sub}>
        Clear specific data areas. This cannot be undone.
      </Text>

      <Pressable
        style={styles.dangerBtn}
        onPress={() =>
          setPending({
            message: "Clear Inventory (products + stock transactions)?",
            fn: resetInventory,
          })
        }
      >
        <Text style={styles.dangerText}>Clear Inventory</Text>
      </Pressable>

      <Pressable
        style={styles.dangerBtn}
        onPress={() =>
          setPending({
            message:
              "Reset Data (keep inventory; clear invoices, purchases, expenses, payments, stock transactions)?",
            fn: resetSoft,
          })
        }
      >
        <Text style={styles.dangerText}>Reset (Keep Stock)</Text>
      </Pressable>

      <Pressable
        style={styles.dangerBtn}
        onPress={() =>
          setPending({
            message:
              "Hard Reset (clear everything: customers, suppliers, products, invoices, purchases, expenses, payments, stock transactions)?",
            fn: resetAll,
          })
        }
      >
        <Text style={styles.dangerText}>Hard Reset</Text>
      </Pressable>

      {/* legacy actions removed per new 3-button layout */}

      {pending && (
        <View style={styles.confirmBox}>
          <Text style={styles.confirmText}>{pending.message}</Text>
          <View style={styles.confirmRow}>
            <Pressable
              style={styles.confirmBtn}
              onPress={async () => {
                const fn = pending.fn;
                setPending(null);
                await runAction(fn);
              }}
            >
              <Text style={styles.confirmBtnText}>Confirm</Text>
            </Pressable>
            <Pressable
              style={styles.cancelBtn}
              onPress={() => setPending(null)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      )}

      {!!status && <Text style={styles.status}>{status}</Text>}

      <View style={styles.section}>
        <Text style={styles.title}>Backup & Restore</Text>
        <Text style={styles.sub}>
          Save a Tally-friendly snapshot or restore one from disk.
        </Text>
        <View style={styles.backupRow}>
          <Pressable style={styles.backupBtn} onPress={handleExportBackup}>
            <Text style={styles.backupBtnText}>Export Tally Backup</Text>
          </Pressable>
          <Pressable
            style={styles.backupBtnOutline}
            onPress={() => fileInputRef.current?.click()}
          >
            <Text style={styles.backupBtnTextOutline}>Import Backup</Text>
          </Pressable>
        </View>
        {isWeb && (
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={handleImportBackup}
          />
        )}
        {!!backupStatus && <Text style={styles.status}>{backupStatus}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    maxWidth: 640,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 16,
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  sub: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 6,
  },
  dangerBtn: {
    height: 42,
    borderRadius: 8,
    backgroundColor: "#fee2e2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  dangerText: {
    color: "#b91c1c",
    fontWeight: "700",
  },
  confirmBox: {
    marginTop: 6,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#f9fafb",
    gap: 8,
  },
  confirmText: {
    fontSize: 12,
    color: "#111827",
  },
  confirmRow: {
    flexDirection: "row",
    gap: 8,
  },
  confirmBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#2563eb",
  },
  confirmBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#e5e7eb",
  },
  cancelBtnText: {
    color: "#111827",
    fontWeight: "700",
    fontSize: 12,
  },
  status: {
    marginTop: 6,
    fontSize: 12,
    color: "#0f172a",
  },
  section: {
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  backupRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
  },
  backupBtn: {
    flex: 1,
    minWidth: 150,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    marginBottom: 8,
  },
  backupBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  backupBtnOutline: {
    flex: 1,
    minWidth: 150,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2563eb",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  backupBtnTextOutline: {
    color: "#2563eb",
    fontWeight: "700",
  },
});
