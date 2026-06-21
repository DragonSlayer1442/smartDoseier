import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { fetchCitizenDossiers, type Dossier } from "@/lib/api";
import { useCitizenAuth } from "@/context/CitizenAuth";
import { colors, spacing, radius, urgencyColor } from "@/constants/theme";

function countMissing(d: Dossier) {
  return d.documents.filter((doc) => doc.status === "Missing" || doc.status === "PendingReview").length;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { session, logout } = useCitizenAuth();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!session) return;
    setLoading(true);
    try {
      const data = await fetchCitizenDossiers(session.nid);
      setDossiers(data);
    } catch {
      setDossiers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [session?.nid]);

  const missingTotal = dossiers.reduce((n, d) => n + countMissing(d), 0);
  const sample = dossiers[0];
  const familyCount = sample?.applicant.family_members_count;

  function handleLogout() {
    logout();
    router.replace("/citizen/login");
  }

  return (
    <Screen edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(session?.name ?? "?").charAt(0)}</Text>
        </View>
        <Text style={styles.name}>{session?.name}</Text>
        <Text style={styles.nid}>NID: {session?.nid}</Text>
        {sample?.applicant.phone && (
          <Text style={styles.phone}>{sample.applicant.phone}</Text>
        )}

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{dossiers.length}</Text>
            <Text style={styles.statLabel}>Dosje</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statNum, missingTotal > 0 && { color: colors.warning }]}>
              {missingTotal}
            </Text>
            <Text style={styles.statLabel}>Dok. në pritje</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{familyCount ?? "—"}</Text>
            <Text style={styles.statLabel}>Anëtarë familje</Text>
          </View>
        </View>
        {familyCount != null && (
          <Text style={styles.statHint}>
            Persona të deklaruar në çertifikatën familjare (për llogaritjen e të ardhurave EKB)
          </Text>
        )}

        <Text style={styles.sectionTitle}>Dosjet e mia</Text>
        {loading && dossiers.length === 0 ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 24 }} />
        ) : (
          dossiers.map((d) => {
            const miss = countMissing(d);
            return (
              <TouchableOpacity
                key={d.dossier_id}
                style={styles.dossierRow}
                onPress={() => router.push(`/citizen/track/${d.dossier_id}`)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.dossierId}>{d.dossier_id}</Text>
                  <Text style={styles.dossierAddr} numberOfLines={1}>{d.property.address}</Text>
                  <Text style={styles.dossierPhase}>Faza {d.current_phase}: {d.phase_name}</Text>
                </View>
                <View style={styles.dossierMeta}>
                  {miss > 0 && (
                    <View style={styles.missBadge}>
                      <Text style={styles.missBadgeText}>{miss} dok.</Text>
                    </View>
                  )}
                  <View style={[styles.urgencyDot, { backgroundColor: urgencyColor(d.urgency_level) }]} />
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Dil nga llogaria</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 100, alignItems: "center" },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  avatarText: { fontSize: 28, fontWeight: "800", color: colors.primary },
  name: { fontSize: 22, fontWeight: "800", color: colors.text },
  nid: { fontSize: 14, fontFamily: "monospace", color: colors.textSecondary, marginTop: 4 },
  phone: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
  statsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    width: "100%",
  },
  stat: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  statNum: { fontSize: 22, fontWeight: "800", color: colors.primary },
  statLabel: { fontSize: 11, color: colors.textMuted, marginTop: 4, textAlign: "center" },
  statHint: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 16,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  sectionTitle: {
    alignSelf: "flex-start",
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  dossierRow: {
    flexDirection: "row",
    width: "100%",
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  dossierId: { fontSize: 12, fontFamily: "monospace", color: colors.primary, fontWeight: "600" },
  dossierAddr: { fontSize: 14, fontWeight: "600", color: colors.text, marginTop: 2 },
  dossierPhase: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  dossierMeta: { alignItems: "flex-end", justifyContent: "center", gap: 6 },
  missBadge: { backgroundColor: colors.warningSoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  missBadgeText: { fontSize: 10, fontWeight: "700", color: colors.warning },
  urgencyDot: { width: 10, height: 10, borderRadius: 5 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
  },
  logoutText: { fontSize: 15, fontWeight: "600", color: colors.error },
});
