import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { DocumentUpload } from "@/components/DocumentUpload";
import { fetchDossier, type Dossier } from "@/lib/api";
import { canAccessDossier, useCitizenAuth } from "@/context/CitizenAuth";
import { useCitizen } from "@/context/CitizenContext";
import { TimelineTracker } from "@/components/TimelineTracker";
import { PlainLanguageWidget } from "@/components/PlainLanguageWidget";
import { NotificationDispatcher } from "@/components/NotificationDispatcher";
import { colors, spacing, radius, urgencyColor } from "@/constants/theme";

export default function TrackDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { session } = useCitizenAuth();
  const { lastDossierId } = useCitizen();
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchDossier(id)
      .then((d) => {
        if (!canAccessDossier(d.dossier_id, d.applicant.nid, session, lastDossierId)) {
          setDenied(true);
          return;
        }
        setDossier(d);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Gabim"))
      .finally(() => setLoading(false));
  }, [id, session, lastDossierId]);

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
            Nuk keni akses në këtë dosje. Hyni me NID tuaj ose skanoni QR-në tuaj.
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/citizen/login")}>
            <Text style={styles.backText}>Hyr</Text>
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

  return (
    <Screen edges={["top"]}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
      </TouchableOpacity>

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

        <DocumentUpload dossier={dossier} onUpdated={setDossier} />

        <PlainLanguageWidget dossier={dossier} />
        <NotificationDispatcher dossier={dossier} />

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
