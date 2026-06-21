import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { documentFileUrl, extractDocument, type Dossier } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

interface Props {
  dossier: Dossier;
  onUpdated: (d: Dossier) => void;
}

export function DocumentUpload({ dossier, onUpdated }: Props) {
  const [loading, setLoading] = useState(false);
  const [loadingDoc, setLoadingDoc] = useState<string | null>(null);
  const missing = dossier.documents.filter((d) => d.status === "Missing");

  async function uploadFromUri(documentName: string, uri: string, fileName: string) {
    setLoading(true);
    setLoadingDoc(documentName);
    try {
      const res = await extractDocument(
        dossier.dossier_id,
        uri,
        fileName,
        documentName,
        "citizen",
      );
      onUpdated(res.dossier);
      Alert.alert("Sukses", "Dokumenti u dërgua. Zyrtari do ta shqyrtojë së shpejti.");
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Ngarkimi dështoi");
    } finally {
      setLoading(false);
      setLoadingDoc(null);
    }
  }

  async function pickFromGallery(documentName: string) {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Leje", "Duhet leja për galerinë");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    await uploadFromUri(documentName, asset.uri, asset.fileName ?? "doc.jpg");
  }

  async function pickFromCamera(documentName: string) {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Leje", "Duhet leja për kamerën");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    await uploadFromUri(documentName, asset.uri, asset.fileName ?? "photo.jpg");
  }

  function startUpload(documentName: string) {
    Alert.alert("Ngarko dokumentin", documentName, [
      { text: "Galeria", onPress: () => pickFromGallery(documentName) },
      { text: "Kamera", onPress: () => pickFromCamera(documentName) },
      { text: "Anulo", style: "cancel" },
    ]);
  }

  function statusLabel(status: string) {
    switch (status) {
      case "Verified":
        return "Verifikuar";
      case "PendingReview":
        return "Në pritje të miratimit";
      case "Missing":
        return "Mungon";
      default:
        return status;
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Dokumentet e mia</Text>
      {dossier.documents.map((doc) => {
        const hasFile = Boolean(doc.upload_file);
        const isBusy = loadingDoc === doc.document_name;

        return (
          <View key={doc.document_name} style={styles.docBlock}>
            <View style={styles.row}>
              <Ionicons
                name={
                  doc.status === "Verified"
                    ? "checkmark-circle"
                    : doc.status === "PendingReview"
                      ? "time"
                      : "alert-circle"
                }
                size={22}
                color={
                  doc.status === "Verified"
                    ? colors.success
                    : doc.status === "PendingReview"
                      ? colors.warning
                      : colors.error
                }
              />
              <View style={styles.rowText}>
                <Text style={styles.docName}>{doc.document_name}</Text>
                <Text style={styles.docStatus}>{statusLabel(doc.status)}</Text>
              </View>
              {doc.status === "Missing" && (
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() => startUpload(doc.document_name)}
                  disabled={loading}
                >
                  {isBusy ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Ionicons name="camera-outline" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              )}
            </View>

            {hasFile && (
              <View style={styles.previewBox}>
                <Image
                  source={{
                    uri: documentFileUrl(dossier.dossier_id, doc.document_name),
                  }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
                <Text style={styles.previewHint}>
                  {doc.status === "PendingReview"
                    ? "Foto e ngarkuar — prisni miratimin e zyrtarit"
                    : "Dokumenti i ngarkuar"}
                </Text>
              </View>
            )}
          </View>
        );
      })}
      {missing.length > 0 && (
        <Text style={styles.hint}>
          Prek ikonën e kamerës për të ngarkuar dokumentet që mungojnë (galeri ose kamera)
        </Text>
      )}
      {loading && !loadingDoc && (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 8 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  title: { fontSize: 14, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  docBlock: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
    marginBottom: spacing.sm,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  rowText: { flex: 1 },
  docName: { fontSize: 14, color: colors.text, fontWeight: "600" },
  docStatus: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  uploadBtn: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  previewBox: {
    marginTop: spacing.xs,
    backgroundColor: colors.bgMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: 200,
    backgroundColor: colors.inkLight,
  },
  previewHint: {
    fontSize: 11,
    color: colors.textMuted,
    padding: spacing.sm,
    textAlign: "center",
  },
  hint: { fontSize: 12, color: colors.textSecondary, marginTop: spacing.xs, lineHeight: 18 },
});
