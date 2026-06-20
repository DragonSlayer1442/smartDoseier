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
import * as Notifications from "expo-notifications";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Header } from "@/components/Screen";
import { fetchDossiers, type Dossier } from "@/lib/api";
import { useAdminAuth } from "@/context/AdminAuth";
import { colors, spacing, radius, urgencyColor } from "@/constants/theme";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function AdminDossiersScreen() {
  const router = useRouter();
  const { logout } = useAdminAuth();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const data = await fetchDossiers();
      setDossiers(data);
      await scheduleAlerts(data);
    } finally {
      setLoading(false);
    }
  }

  async function scheduleAlerts(data: Dossier[]) {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") return;

    const urgent = data.filter(
      (d) =>
        d.days_stuck >= 14 ||
        d.urgency_level === "CRITICAL" ||
        (d.appeal_days_remaining !== null && d.appeal_days_remaining <= 16)
    );

    for (const [i, d] of urgent.slice(0, 3).entries()) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title:
            d.appeal_days_remaining !== null
              ? `⏰ ${d.appeal_days_remaining} ditë ankim — ${d.dossier_id}`
              : `🚨 ${d.days_stuck} ditë bllokim — ${d.dossier_id}`,
          body: `${d.applicant.full_name}: ${d.phase_name}`,
          data: { dossierId: d.dossier_id },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 8 + i * 5 },
      });
    }
  }

  useEffect(() => {
    load();
  }, []);

  const urgent = dossiers
    .filter((d) => ["CRITICAL", "HIGH"].includes(d.urgency_level))
    .sort((a, b) => b.days_stuck - a.days_stuck);

  return (
    <Screen edges={["top"]}>
      <View style={styles.topBar}>
        <Header title="Dosje Urgjente" subtitle={`${urgent.length} kërkojnë vëmendje`} />
        <TouchableOpacity onPress={logout} style={styles.logout}>
          <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.bureauRed} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.bureauRed} />}
        >
          {urgent.map((d) => (
            <TouchableOpacity
              key={d.dossier_id}
              style={styles.card}
              onPress={() => router.push(`/citizen/track/${d.dossier_id}`)}
            >
              <View style={[styles.stripe, { backgroundColor: urgencyColor(d.urgency_level) }]} />
              <View style={styles.cardBody}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardId}>{d.dossier_id}</Text>
                  <Text style={[styles.badge, { color: urgencyColor(d.urgency_level) }]}>
                    {d.urgency_level}
                  </Text>
                </View>
                <Text style={styles.name}>{d.applicant.full_name}</Text>
                <Text style={styles.phase}>Faza {d.current_phase}: {d.phase_name}</Text>
                <View style={styles.stats}>
                  <View style={styles.stat}>
                    <Ionicons name="time-outline" size={14} color={colors.critical} />
                    <Text style={styles.statText}>{d.days_stuck} ditë bllokim</Text>
                  </View>
                  {d.appeal_days_remaining !== null && (
                    <View style={styles.stat}>
                      <Ionicons name="alarm-outline" size={14} color={colors.high} />
                      <Text style={styles.statText}>{d.appeal_days_remaining}d ankim</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.warning} numberOfLines={2}>
                  {d.ai_engine_metadata.process_bottleneck_warning}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "flex-start" },
  logout: { padding: spacing.lg, paddingTop: spacing.md + 8 },
  list: { padding: spacing.lg, paddingBottom: 100, gap: spacing.md },
  card: {
    flexDirection: "row",
    backgroundColor: colors.inkLight,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  stripe: { width: 5 },
  cardBody: { flex: 1, padding: spacing.md },
  cardHeader: { flexDirection: "row", justifyContent: "space-between" },
  cardId: { fontSize: 12, fontFamily: "monospace", color: colors.terracotta },
  badge: { fontSize: 11, fontWeight: "800" },
  name: { fontSize: 18, fontWeight: "700", color: colors.paper, marginTop: 6 },
  phase: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  stats: { flexDirection: "row", gap: 16, marginTop: 10 },
  stat: { flexDirection: "row", alignItems: "center", gap: 4 },
  statText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  warning: { fontSize: 12, color: colors.high, marginTop: 8, lineHeight: 16 },
});
