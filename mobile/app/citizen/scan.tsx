import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Header } from "@/components/Screen";
import { parseDossierIdFromQr } from "@/lib/api";
import { useCitizen } from "@/context/CitizenContext";
import { colors, spacing, radius } from "@/constants/theme";

export default function ScanScreen() {
  const router = useRouter();
  const { setLastDossierId } = useCitizen();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manualId, setManualId] = useState("DOS-2026-EKB-001");
  const [showManual, setShowManual] = useState(false);

  const openDossier = useCallback(
    (id: string) => {
      const clean = id.trim().toUpperCase();
      if (!clean.startsWith("DOS-")) {
        Alert.alert("Kod i pavlefshëm", "Skanoni një QR të vlefshëm Dosja Inteligjente.");
        return;
      }
      setLastDossierId(clean);
      router.push(`/citizen/track/${clean}`);
    },
    [router, setLastDossierId]
  );

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  if (!permission) {
    return (
      <Screen>
        <Text style={styles.loadingText}>Duke ngarkuar kamerën...</Text>
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen>
        <Header title="Akses Kamerë" subtitle="Nevojitet për skanimin e QR" />
        <View style={styles.permBox}>
          <Ionicons name="camera-outline" size={48} color={colors.terracotta} />
          <Text style={styles.permText}>
            Lejoni kamerën për të skanuar kodin QR nga dokumenti zyrtar.
          </Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Lejo Kamerën</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openSettings()}>
            <Text style={styles.settingsLink}>Hap Cilësimet</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top"]}>
      <Header title="Skano QR" subtitle="Hap dosjen pa regjistrim" />

      {!showManual ? (
        <View style={styles.cameraWrap}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={
              scanned
                ? undefined
                : ({ data }) => {
                    setScanned(true);
                    const id = parseDossierIdFromQr(data);
                    if (id) {
                      openDossier(id);
                    } else {
                      Alert.alert("QR i panjohur", data, [
                        { text: "OK", onPress: () => setScanned(false) },
                      ]);
                    }
                  }
            }
          />
          <View style={styles.overlay}>
            <View style={styles.frame} />
            <Text style={styles.hint}>Vendosni kodin QR brenda kornizës</Text>
          </View>
          {scanned && (
            <TouchableOpacity style={styles.rescan} onPress={() => setScanned(false)}>
              <Text style={styles.rescanText}>Skano përsëri</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : null}

      <View style={styles.manual}>
        <TouchableOpacity
          style={styles.toggleManual}
          onPress={() => setShowManual(!showManual)}
        >
          <Ionicons name={showManual ? "camera" : "keypad"} size={18} color={colors.terracotta} />
          <Text style={styles.toggleText}>
            {showManual ? "Përdor kamerën" : "Vendos ID manualisht"}
          </Text>
        </TouchableOpacity>

        {showManual && (
          <>
            <TextInput
              style={styles.input}
              value={manualId}
              onChangeText={setManualId}
              placeholder="DOS-2026-EKB-001"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.openBtn} onPress={() => openDossier(manualId)}>
              <Text style={styles.openBtnText}>Hap Dosjen</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={styles.quickRow}>
          {["DOS-2026-EKB-001", "DOS-2026-SHP-003", "DOS-2026-EKB-101"].map((id) => (
            <TouchableOpacity key={id} style={styles.quickChip} onPress={() => openDossier(id)}>
              <Text style={styles.quickText}>{id.replace("DOS-2026-", "")}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  loadingText: { color: colors.textSecondary, textAlign: "center", marginTop: 40 },
  permBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.md },
  permText: { fontSize: 15, color: colors.textSecondary, textAlign: "center", lineHeight: 22 },
  permBtn: { backgroundColor: colors.terracotta, paddingHorizontal: 32, paddingVertical: 14, borderRadius: radius.lg },
  permBtnText: { fontSize: 16, fontWeight: "700", color: colors.paper },
  settingsLink: { fontSize: 14, color: colors.terracotta, marginTop: 8 },
  cameraWrap: { flex: 1, marginHorizontal: spacing.lg, borderRadius: radius.xl, overflow: "hidden", minHeight: 340 },
  camera: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  frame: {
    width: 220,
    height: 220,
    borderWidth: 3,
    borderColor: colors.terracotta,
    borderRadius: radius.lg,
    backgroundColor: "transparent",
  },
  hint: {
    position: "absolute",
    bottom: 24,
    color: colors.paper,
    fontSize: 14,
    fontWeight: "600",
    backgroundColor: colors.overlay,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  rescan: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: colors.overlay,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  rescanText: { color: colors.paper, fontSize: 13, fontWeight: "600" },
  manual: { padding: spacing.lg, gap: spacing.sm },
  toggleManual: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  toggleText: { fontSize: 14, color: colors.terracotta, fontWeight: "600" },
  input: {
    backgroundColor: colors.inkLight,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.paper,
    fontSize: 15,
    fontFamily: "monospace",
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  openBtn: {
    backgroundColor: colors.sage,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
  },
  openBtnText: { fontSize: 16, fontWeight: "700", color: colors.paper },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: spacing.sm },
  quickChip: {
    backgroundColor: colors.inkLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  quickText: { fontSize: 12, color: colors.textSecondary, fontFamily: "monospace" },
});
