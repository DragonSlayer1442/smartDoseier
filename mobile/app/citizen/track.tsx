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
import { Screen, Header } from "@/components/Screen";
import { fetchDossiers, type Dossier } from "@/lib/api";
import { useCitizen } from "@/context/CitizenContext";
import { colors, spacing, radius, urgencyColor } from "@/constants/theme";

export default function TrackListScreen() {
  const router = useRouter();
  const { setLastDossierId } = useCitizen();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setError(null);
      const data = await fetchDossiers();
      setDossiers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gabim");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading && dossiers.length === 0) {
    return (
      <Screen>
        <ActivityIndicator color={colors.terracotta} style={{ marginTop: 60 }} />
      </Screen>
    );
  }

  return (
    <Screen edges={["top"]}>
      <Header title="Dosjet" subtitle="Zgjidhni ose skanoni QR" />
      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="warning" size={18} color={colors.critical} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={load}>
            <Text style={styles.retry}>Riprovo</Text>
          </TouchableOpacity>
        </View>
      )}
      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.terracotta} />}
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
            <View style={[styles.urgencyBar, { backgroundColor: urgencyColor(d.urgency_level) }]} />
            <View style={styles.cardBody}>
              <Text style={styles.cardId}>{d.dossier_id}</Text>
              <Text style={styles.cardName}>{d.applicant.full_name}</Text>
              <Text style={styles.cardPhase}>
                Faza {d.current_phase}: {d.phase_name}
              </Text>
              <View style={styles.cardMeta}>
                <Text style={styles.metaItem}>
                  {d.procedure_type.includes("EKB") ? "EKB" : "SHP"}
                </Text>
                {d.appeal_days_remaining !== null && (
                  <Text style={styles.appeal}>⏱ {d.appeal_days_remaining}d ankim</Text>
                )}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.critical + "15",
    padding: spacing.md,
    borderRadius: radius.md,
  },
  errorText: { flex: 1, fontSize: 13, color: colors.critical },
  retry: { fontSize: 13, fontWeight: "700", color: colors.terracotta },
  list: { padding: spacing.lg, paddingBottom: 100, gap: spacing.sm },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.inkLight,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  urgencyBar: { width: 4, alignSelf: "stretch" },
  cardBody: { flex: 1, padding: spacing.md },
  cardId: { fontSize: 12, fontFamily: "monospace", color: colors.terracotta },
  cardName: { fontSize: 17, fontWeight: "700", color: colors.paper, marginTop: 4 },
  cardPhase: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  cardMeta: { flexDirection: "row", gap: 12, marginTop: 8 },
  metaItem: { fontSize: 11, fontWeight: "700", color: colors.textMuted },
  appeal: { fontSize: 11, fontWeight: "700", color: colors.critical },
});
