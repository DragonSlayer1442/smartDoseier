import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { fetchDossier, approveDocument, sendDossierWhatsApp, documentFileUrl, type Dossier } from "@/lib/api";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { DocumentUpload } from "@/components/DocumentUpload";
import { canAccessDossier, useCitizenAuth } from "@/context/CitizenAuth";
import { useAdminAuth } from "@/context/AdminAuth";
import { TimelineTracker } from "@/components/TimelineTracker";
import { PlainLanguageWidget } from "@/components/PlainLanguageWidget";
import { colors, spacing, radius, urgencyColor } from "@/constants/theme";

export default function TrackDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { session } = useCitizenAuth();
  const { isAuthenticated: isAdmin } = useAdminAuth();
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);

  const reload = useCallback(() => {
    if (!id) return;
    setLoading(true);
    fetchDossier(id)
      .then((d) => {
        if (!canAccessDossier(d.dossier_id, d.applicant.nid, session, isAdmin)) {
          setDenied(true);
          return;
        }
        setDenied(false);
        setDossier(d);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Gabim"))
      .finally(() => setLoading(false));
  }, [id, session, isAdmin]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function handleApprove(docName: string) {
    if (!dossier) return;
    try {
      await approveDocument(dossier.dossier_id, docName);
      Alert.alert("Miratuar", `${docName} u verifikua.`);
      reload();
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Dështoi");
    }
  }

  async function handleSendWhatsApp() {
    if (!dossier) return;
    try {
      const res = await sendDossierWhatsApp(dossier.dossier_id);
      const mode = res.whatsapp?.mode;
      const msg =
        mode === "twilio_whatsapp"
          ? `Statusi u dërgua me WhatsApp te ${res.phone}`
          : mode === "twilio_sms_fallback"
            ? `U dërgua me SMS te ${res.phone}`
            : `Simulim te ${res.phone}`;
      Alert.alert("Njoftim", msg);
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Dështoi dërgimi");
    }
  }

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} style={{ marginTop: 80 }} />
      </Screen>
    );
  }

  if (denied) {
    return (
      <Screen>
        <View style={styles.errorWrap}>
          <Ionicons name="lock-closed" size={48} color={colors.textMuted} />
          <Text style={styles.errorText}>
            Nuk keni akses në këtë dosje. Hyni me NID tuaj për të parë vetëm dosjet e tua.
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>Kthehu</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  if (error || !dossier) {
    return (
      <Screen>
        <View style={styles.errorWrap}>
          <Ionicons name="alert-circle" size={48} color={colors.critical} />
          <Text style={styles.errorText}>{error ?? "Dosja nuk u gjet"}</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>Kthehu</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const urgency = urgencyColor(dossier.urgency_level);
  const pending = dossier.documents.filter((doc) => doc.status === "PendingReview");

  return (
    <Screen edges={["top"]}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
      </TouchableOpacity>

      {isAdmin && (
        <View style={styles.adminBar}>
          <Ionicons name="shield-checkmark" size={16} color={colors.error} />
          <Text style={styles.adminBarText}>Pamje administratori — të gjitha dosjet</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero card */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <Text style={styles.dossierId}>{dossier.dossier_id}</Text>
            <View style={[styles.urgencyBadge, { backgroundColor: urgency + "25" }]}>
              <Text style={[styles.urgencyText, { color: urgency }]}>{dossier.urgency_level}</Text>
            </View>
          </View>
          <Text style={styles.applicant}>{dossier.applicant.full_name}</Text>
          <Text style={styles.address}>{dossier.property.address}</Text>

          <View style={styles.phaseCard}>
            <Text style={styles.phaseLabel}>FAZA AKTUALE</Text>
            <Text style={styles.phaseName}>{dossier.phase_name}</Text>
            <Text style={styles.phaseNum}>Hapi {dossier.current_phase} nga procedura</Text>
          </View>

          {dossier.appeal_days_remaining !== null && (
            <View style={styles.appealBanner}>
              <Ionicons name="time" size={18} color={colors.critical} />
              <Text style={styles.appealText}>
                {dossier.appeal_days_remaining} ditë të mbetura për ankim
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.sectionTitle}>Gjurma e Procesit</Text>
        <TimelineTracker dossier={dossier} />

        {isAdmin && (
          <View style={styles.adminActions}>
            <Text style={styles.sectionTitle}>Veprime administratori</Text>
            {dossier.documents
              .filter((doc) => doc.upload_file && doc.status === "PendingReview")
              .map((doc) => (
                <View key={`img-${doc.document_name}`} style={styles.reviewCard}>
                  <Text style={styles.reviewTitle}>{doc.document_name} — review</Text>
                  <Image
                    source={{ uri: documentFileUrl(dossier.dossier_id, doc.document_name) }}
                    style={styles.reviewImage}
                    resizeMode="contain"
                  />
                </View>
              ))}
            {pending.map((doc) => (
              <TouchableOpacity
                key={doc.document_name}
                style={styles.approveBtn}
                onPress={() => handleApprove(doc.document_name)}
              >
                <Ionicons name="checkmark-circle" size={16} color="#fff" />
                <Text style={styles.approveText}>Mirato {doc.document_name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.waBtn} onPress={handleSendWhatsApp}>
              <Ionicons name="logo-whatsapp" size={16} color="#fff" />
              <Text style={styles.approveText}>Dërgo statusin e kontratës</Text>
            </TouchableOpacity>
          </View>
        )}

        <DocumentUpload dossier={dossier} onUpdated={setDossier} />

        <PlainLanguageWidget dossier={dossier} />

        <View style={styles.aiHint}>
          <Ionicons name="sparkles" size={16} color={colors.terracotta} />
          <Text style={styles.aiHintText}>
            Pyetje shtesë? Shkoni te skeda "Ndihmë AI" me kontekst të dosjes.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  adminBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.errorSoft,
    borderRadius: radius.md,
  },
  adminBarText: { fontSize: 12, fontWeight: "600", color: colors.error, flex: 1 },
  adminActions: { marginBottom: spacing.lg, gap: spacing.sm },
  reviewCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  reviewTitle: { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginBottom: spacing.sm },
  reviewImage: { width: "100%", height: 220, borderRadius: radius.sm, backgroundColor: colors.inkLight },
  approveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.success,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: "flex-start",
  },
  approveText: { fontSize: 13, fontWeight: "700", color: "#fff" },
  waBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#25D366",
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: "flex-start",
  },
  content: { paddingHorizontal: spacing.lg, paddingBottom: 120 },
  hero: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dossierId: { fontSize: 13, fontFamily: "monospace", color: colors.primary },
  urgencyBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full },
  urgencyText: { fontSize: 11, fontWeight: "800" },
  applicant: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: spacing.sm },
  address: { fontSize: 14, color: colors.textSecondary, marginTop: 4, lineHeight: 20 },
  phaseCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  phaseLabel: { fontSize: 10, fontWeight: "800", color: colors.primary, letterSpacing: 1.5 },
  phaseName: { fontSize: 17, fontWeight: "700", color: colors.text, marginTop: 4 },
  phaseNum: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  appealBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: spacing.md,
    backgroundColor: colors.critical + "15",
    padding: spacing.md,
    borderRadius: radius.md,
  },
  appealText: { fontSize: 14, fontWeight: "600", color: colors.critical, flex: 1 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.textSecondary,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  aiHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: spacing.md,
    backgroundColor: colors.inkLight,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  aiHintText: { flex: 1, fontSize: 13, color: colors.textSecondary },
  errorWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.md },
  errorText: { fontSize: 15, color: colors.textSecondary, textAlign: "center" },
  backBtn: { backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: radius.md },
  backText: { color: "#fff", fontWeight: "700" },
});
