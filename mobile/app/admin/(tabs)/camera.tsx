import { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Header } from "@/components/Screen";
import { extractDocument, parseDossierIdFromQr } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

type Mode = "qr" | "doc";

export default function AdminCameraScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>("qr");
  const [dossierId, setDossierId] = useState("DOS-2026-EKB-001");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [scanned, setScanned] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const openDossier = useCallback(
    (id: string) => {
      const clean = id.trim().toUpperCase();
      if (!clean.startsWith("DOS-")) {
        Alert.alert("Kod i pavlefshëm", "Skanoni QR nga dosja zyrtare ose kontrata.");
        return;
      }
      router.push(`/citizen/track/${clean}`);
    },
    [router]
  );

  async function uploadPhoto(uri: string) {
    setLoading(true);
    setResult(null);
    try {
      const res = await extractDocument(
        dossierId,
        uri,
        "scan.jpg",
        "Çertifikatë Pronësie",
        "admin"
      );
      setResult(JSON.stringify(res.extracted_meta, null, 2));
      Alert.alert("Sukses", "Dokumenti u ngarkua dhe AI nxjori të dhënat.");
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Ngarkimi dështoi");
    } finally {
      setLoading(false);
    }
  }

  async function takePhoto() {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (photo?.uri) {
        setPreview(photo.uri);
        await uploadPhoto(photo.uri);
      }
    } catch {
      Alert.alert("Gabim", "Nuk u arrit të kapet fotografia");
    }
  }

  async function pickFromGallery() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      setPreview(res.assets[0].uri);
      await uploadPhoto(res.assets[0].uri);
    }
  }

  if (!permission?.granted) {
    return (
      <Screen>
        <Header title="Skaner Admin" subtitle="QR dosje ose dokument" />
        <View style={styles.perm}>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permText}>Lejo Kamerën</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top"]}>
      <Header
        title="Skaner Admin"
        subtitle={mode === "qr" ? "Skano QR nga kontrata / dosja" : "Kap dokument për dosje"}
      />

      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === "qr" && styles.modeBtnActive]}
          onPress={() => {
            setMode("qr");
            setScanned(false);
            setPreview(null);
          }}
        >
          <Ionicons name="qr-code" size={18} color={mode === "qr" ? "#fff" : colors.textSecondary} />
          <Text style={[styles.modeText, mode === "qr" && styles.modeTextActive]}>QR Dosje</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === "doc" && styles.modeBtnActive]}
          onPress={() => {
            setMode("doc");
            setScanned(false);
          }}
        >
          <Ionicons name="document-text" size={18} color={mode === "doc" ? "#fff" : colors.textSecondary} />
          <Text style={[styles.modeText, mode === "doc" && styles.modeTextActive]}>Dokument</Text>
        </TouchableOpacity>
      </View>

      {mode === "qr" ? (
        <ScrollView contentContainerStyle={styles.qrWrap}>
          <View style={styles.cameraBox}>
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
                        Alert.alert("Dosja u gjet", id, [
                          { text: "Hap", onPress: () => openDossier(id) },
                          { text: "Skano përsëri", onPress: () => setScanned(false) },
                        ]);
                      } else {
                        Alert.alert("QR i panjohur", data);
                        setScanned(false);
                      }
                    }
              }
            />
            <View style={styles.qrFrame} pointerEvents="none" />
          </View>
          <Text style={styles.hint}>
            Skanoni QR-në nga dosja e shkarkuar në web (Kontrata & Dosje). Si admin shihni të gjitha dosjet.
          </Text>
          <Text style={styles.label}>Ose shkruani ID manualisht</Text>
          <TextInput
            style={styles.input}
            value={dossierId}
            onChangeText={setDossierId}
            autoCapitalize="characters"
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity style={styles.openBtn} onPress={() => openDossier(dossierId)}>
            <Text style={styles.openBtnText}>Hap dosjen</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <>
          <Text style={styles.label}>ID Dosje</Text>
          <TextInput
            style={styles.input}
            value={dossierId}
            onChangeText={setDossierId}
            autoCapitalize="characters"
            placeholderTextColor={colors.textMuted}
          />

          <View style={styles.cameraBox}>
            {preview ? (
              <Image source={{ uri: preview }} style={styles.preview} />
            ) : (
              <CameraView ref={cameraRef} style={styles.camera} facing="back" />
            )}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.captureBtn} onPress={takePhoto} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={colors.paper} />
              ) : (
                <>
                  <Ionicons name="camera" size={22} color={colors.paper} />
                  <Text style={styles.captureText}>Kap Foto</Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.galleryBtn} onPress={pickFromGallery} disabled={loading}>
              <Ionicons name="images" size={22} color={colors.terracotta} />
            </TouchableOpacity>
          </View>

          {preview && (
            <TouchableOpacity onPress={() => setPreview(null)}>
              <Text style={styles.retake}>Foto e re</Text>
            </TouchableOpacity>
          )}

          {result && (
            <View style={styles.result}>
              <Text style={styles.resultTitle}>Të dhëna të nxjerra nga AI</Text>
              <Text style={styles.resultBody}>{result}</Text>
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  perm: { flex: 1, alignItems: "center", justifyContent: "center" },
  permBtn: { backgroundColor: colors.terracotta, padding: spacing.lg, borderRadius: radius.lg },
  permText: { color: colors.paper, fontWeight: "700" },
  modeRow: {
    flexDirection: "row",
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.inkLight,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  modeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  modeText: { fontSize: 13, fontWeight: "700", color: colors.textSecondary },
  modeTextActive: { color: "#fff" },
  qrWrap: { paddingBottom: 120 },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginHorizontal: spacing.lg,
    marginBottom: 6,
    fontWeight: "600",
  },
  input: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.inkLight,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.paper,
    fontFamily: "monospace",
    borderWidth: 1,
    borderColor: colors.inkMuted,
    marginBottom: spacing.md,
  },
  cameraBox: {
    marginHorizontal: spacing.lg,
    height: 280,
    borderRadius: radius.xl,
    overflow: "hidden",
    backgroundColor: colors.inkMuted,
    position: "relative",
  },
  camera: { flex: 1 },
  preview: { flex: 1, resizeMode: "cover" },
  qrFrame: {
    position: "absolute",
    top: "18%",
    left: "12%",
    right: "12%",
    bottom: "18%",
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.lg,
  },
  hint: {
    fontSize: 13,
    color: colors.textSecondary,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    lineHeight: 20,
  },
  openBtn: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
  },
  openBtnText: { color: "#fff", fontWeight: "700" },
  actions: { flexDirection: "row", padding: spacing.lg, gap: spacing.sm, alignItems: "center" },
  captureBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.bureauRed,
    borderRadius: radius.lg,
    paddingVertical: 16,
  },
  captureText: { fontSize: 16, fontWeight: "700", color: colors.paper },
  galleryBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.inkLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.terracotta,
  },
  retake: { textAlign: "center", color: colors.terracotta, fontSize: 14, fontWeight: "600" },
  result: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.inkLight,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.sage + "50",
  },
  resultTitle: { fontSize: 12, fontWeight: "700", color: colors.sage, marginBottom: 6 },
  resultBody: { fontSize: 12, color: colors.paper, fontFamily: "monospace" },
});
