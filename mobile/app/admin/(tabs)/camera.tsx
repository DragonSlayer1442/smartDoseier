import { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Header } from "@/components/Screen";
import { extractDocument } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

export default function AdminCameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [dossierId, setDossierId] = useState("DOS-2026-EKB-101");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);

  async function uploadPhoto(uri: string) {
    setLoading(true);
    setResult(null);
    try {
      const res = await extractDocument(dossierId, uri, "scan.jpg", "image/jpeg");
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
        <Header title="Skano Dokument" subtitle="Kap & ngarko në dosje" />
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
      <Header title="Skano Dokument" subtitle="Ngarko direkt në dosje" />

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
    </Screen>
  );
}

const styles = StyleSheet.create({
  perm: { flex: 1, alignItems: "center", justifyContent: "center" },
  permBtn: { backgroundColor: colors.terracotta, padding: spacing.lg, borderRadius: radius.lg },
  permText: { color: colors.paper, fontWeight: "700" },
  label: { fontSize: 12, color: colors.textSecondary, marginHorizontal: spacing.lg, marginBottom: 6, fontWeight: "600" },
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
  },
  camera: { flex: 1 },
  preview: { flex: 1, resizeMode: "cover" },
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
