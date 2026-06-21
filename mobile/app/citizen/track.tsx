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
import { useRouter, Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Header } from "@/components/Screen";
import { fetchCitizenDossiers, type Dossier } from "@/lib/api";
import { useCitizen } from "@/context/CitizenContext";
import { useCitizenAuth } from "@/context/CitizenAuth";
import { colors, spacing, radius, urgencyColor, urgencyBg } from "@/constants/theme";

export default function TrackListScreen() {
  const router = useRouter();
  const { setLastDossierId } = useCitizen();
  const { session, logout } = useCitizenAuth();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setError(null);
      if (!session) {
        setDossiers([]);
        return;
      }
      const data = await fetchCitizenDossiers(session.nid);
      setDossiers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gabim");
      setDossiers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [session?.nid]);

  if (!session) {
    return (
      <Screen edges={["top"]}>
        <Header title="Dosja Ime" subtitle="Kërkohet hyrja" />
        <View style={styles.empty}>
          <Ionicons name="lock-closed-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Hyni me NID</Text>
          <Text style={styles.emptyText}>
            Identifikohuni me NID për të parë dosjet tuaja, ngarkuar dokumente dhe ndjekur fazën.
          </Text>
          <Link href="/citizen/login" asChild>
            <TouchableOpacity style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Hyr me NID</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top"]}>
      <View style={styles.topRow}>
        <Header
          title={`Përshëndetje, ${session.name.split(" ")[0]}`}
          subtitle="Dosjet tuaja"
        />
        <TouchableOpacity onPress={logout} style={styles.logout}>
          <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={load}>
            <Text style={styles.retry}>Riprovo</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading && dossiers.length === 0 ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />
          }
        >
          {dossiers.map((d) => (
            <TouchableOpacity
              key={d.dossier_id}
              style={styles.card}
              onPress={() => {
                setLastDossierId(d.dossier_id);
                router.push(`/citizen/track/${d.dossier_id}`);
              }}
              activeOpacity={0.85}
            >
              <View style={[styles.urgencyDot, { backgroundColor: urgencyColor(d.urgency_level) }]} />
              <View style={styles.cardBody}>
                <Text style={styles.cardId}>{d.dossier_id}</Text>
                <Text style={styles.cardPhase}>
                  Faza {d.current_phase}: {d.phase_name}
                </Text>
                {d.documents.some((doc) => doc.status === "Missing" || doc.status === "PendingReview") && (
                  <Text style={styles.missingHint}>
                    {d.documents.filter((doc) => doc.status === "Missing").length} mungon ·{" "}
                    {d.documents.filter((doc) => doc.status === "PendingReview").length} në pritje
                  </Text>
                )}
                <View style={[styles.badge, { backgroundColor: urgencyBg(d.urgency_level) }]}>
                  <Text style={[styles.badgeText, { color: urgencyColor(d.urgency_level) }]}>
                    {d.urgency_level}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
          {dossiers.length === 0 && !loading && (
            <Text style={styles.noData}>Nuk u gjet dosje për llogarinë tuaj.</Text>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: "row", alignItems: "flex-start" },
  logout: { padding: spacing.lg, paddingTop: spacing.md + 4 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.md },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: colors.text },
  emptyText: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20 },
  primaryBtn: { backgroundColor: colors.primary, paddingHorizontal: 28, paddingVertical: 14, borderRadius: radius.md, marginTop: spacing.md },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  secondaryBtn: { paddingVertical: 12 },
  secondaryBtnText: { color: colors.primary, fontWeight: "600" },
  errorBox: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, backgroundColor: colors.errorSoft, padding: spacing.md, borderRadius: radius.md },
  errorText: { fontSize: 13, color: colors.error },
  retry: { fontSize: 13, fontWeight: "700", color: colors.primary, marginTop: 4 },
  list: { padding: spacing.lg, paddingBottom: 100, gap: spacing.sm },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  urgencyDot: { width: 8, height: 8, borderRadius: 4 },
  cardBody: { flex: 1 },
  cardId: { fontSize: 13, fontFamily: "monospace", color: colors.primary, fontWeight: "600" },
  cardPhase: { fontSize: 15, fontWeight: "600", color: colors.text, marginTop: 4 },
  missingHint: { fontSize: 12, color: colors.warning, marginTop: 4, fontWeight: "600" },
  badge: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  noData: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
});
