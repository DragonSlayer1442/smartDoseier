import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { extractDocument, type Dossier } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

interface Props {
  dossier: Dossier;
  onUpdated: (d: Dossier) => void;
}

export function DocumentUpload({ dossier, onUpdated }: Props) {
  const [loading, setLoading] = useState(false);
  const missing = dossier.documents.filter((d) => d.status === "Missing");

  async function pickAndUpload(documentName: string) {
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
    setLoading(true);
    try {
      const res = await extractDocument(
        dossier.dossier_id,
        asset.uri,
        asset.fileName ?? "doc.jpg",
        documentName,
        "citizen"
      );
      onUpdated(res.dossier);
      Alert.alert("Sukses", "Dokumenti u dërgua. Zyrtari do ta shqyrtojë së shpejti.");
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Ngarkimi dështoi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Dokumentet e mia</Text>
      {dossier.documents.map((doc) => (
        <View key={doc.document_name} style={styles.row}>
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
            <Text style={styles.docStatus}>{doc.status}</Text>
          </View>
          {doc.status === "Missing" && (
            <TouchableOpacity
              style={styles.uploadBtn}
              onPress={() => pickAndUpload(doc.document_name)}
              disabled={loading}
            >
              <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      ))}
      {missing.length > 0 && (
        <Text style={styles.hint}>Ngarkoni dokumentet që mungojnë — vetëm për dosjen tuaj</Text>
      )}
      {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: 8 }} />}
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
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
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
  hint: { fontSize: 12, color: colors.textSecondary, marginTop: spacing.sm },
});
