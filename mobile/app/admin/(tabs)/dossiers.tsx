import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Header } from "@/components/Screen";
import {
  fetchDossiers,
  fetchNotifications,
  approveDocument,
  sendDossierWhatsApp,
  type Dossier,
  type Notification,
} from "@/lib/api";
import { filterAdminNotifications } from "@/lib/citizenNotifications";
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
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastNotifCount, setLastNotifCount] = useState(0);

  const load = useCallback(async () => {
    try {
      const [data, notifs] = await Promise.all([
        fetchDossiers(),
        fetchNotifications(true),
      ]);
      const adminNotifs = filterAdminNotifications(notifs);
      setDossiers(data);
      setNotifications(adminNotifs);

      if (adminNotifs.length > lastNotifCount && lastNotifCount > 0) {
        const latest = adminNotifs[0];
        await Notifications.scheduleNotificationAsync({
          content: {
            title: latest.title,
            body: latest.message,
            data: { dossierId: latest.dossier_id },
          },
          trigger: null,
        });
      }
      setLastNotifCount(adminNotifs.length);
    } finally {
      setLoading(false);
    }
  }, [lastNotifCount]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 12000);
    return () => clearInterval(interval);
  }, [load]);

  async function handleSendWhatsApp(dossierId: string) {
    try {
      const res = await sendDossierWhatsApp(dossierId);
      const mode = res.whatsapp?.mode;
      const setup = res.whatsapp?.setup as { activate_url?: string; steps?: string[] } | undefined;
      let msg =
        mode === "twilio_whatsapp"
          ? `Statusi u dërgua me WhatsApp te ${res.phone}`
          : mode === "twilio_sms_fallback"
            ? `WhatsApp jo aktiv — u dërgua me SMS te ${res.phone}`
            : `Simulim te ${res.phone}`;
      if (setup?.activate_url && mode === "twilio_sms_fallback") {
        msg += `\n\nPër WhatsApp: aktivizoni sandbox-in Twilio dhe dërgoni 'join <kodi>' te +14155238886.`;
      }
      Alert.alert("Njoftim", msg);
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Dështoi dërgimi");
    }
  }

  async function handleApprove(dossierId: string, docName: string) {
    try {
      await approveDocument(dossierId, docName);
      Alert.alert("Miratuar", `${docName} u verifikua. Dosja kalon në fazën tjetër nëse të gjitha dokumentet janë OK.`);
      load();
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Dështoi");
    }
  }

  const urgent = dossiers
    .filter((d) => ["CRITICAL", "HIGH", "MEDIUM"].includes(d.urgency_level))
    .sort((a, b) => b.days_stuck - a.days_stuck);

  return (
    <Screen edges={["top"]}>
      <View style={styles.topBar}>
        <Header title="Admin Inbox" subtitle={`${notifications.length} njoftime të reja`} />
        <TouchableOpacity onPress={logout} style={styles.logout}>
          <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {notifications.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.notifBar} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: 8 }}>
          {notifications.slice(0, 5).map((n) => (
            <TouchableOpacity
              key={n.id}
              style={styles.notifChip}
              onPress={() => router.push(`/citizen/track/${n.dossier_id}`)}
            >
              <Ionicons name="notifications" size={14} color={colors.warning} />
              <Text style={styles.notifText} numberOfLines={2}>{n.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {loading && dossiers.length === 0 ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        >
          {urgent.map((d) => {
            const pending = d.documents.filter((doc) => doc.status === "PendingReview");
            return (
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
                  {pending.map((doc) => (
                    <TouchableOpacity
                      key={doc.document_name}
                      style={styles.approveBtn}
                      onPress={() => handleApprove(d.dossier_id, doc.document_name)}
                    >
                      <Ionicons name="checkmark-circle" size={16} color="#fff" />
                      <Text style={styles.approveText}>Mirato {doc.document_name}</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    style={styles.waBtn}
                    onPress={() => handleSendWhatsApp(d.dossier_id)}
                  >
                    <Ionicons name="logo-whatsapp" size={16} color="#fff" />
                    <Text style={styles.approveText}>Dërgo statusin e kontratës</Text>
                  </TouchableOpacity>
                  <Text style={styles.warning} numberOfLines={2}>
                    {d.ai_engine_metadata.process_bottleneck_warning}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "flex-start" },
  logout: { padding: spacing.lg, paddingTop: spacing.md + 8 },
  notifBar: { maxHeight: 72, marginBottom: spacing.sm },
  notifChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.warning + "20",
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: 200,
    borderWidth: 1,
    borderColor: colors.warning + "40",
  },
  notifText: { fontSize: 11, color: colors.text, flex: 1 },
  list: { padding: spacing.lg, paddingBottom: 100, gap: spacing.md },
  card: {
    flexDirection: "row",
    backgroundColor: colors.bgMuted,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  stripe: { width: 5 },
  cardBody: { flex: 1, padding: spacing.md },
  cardHeader: { flexDirection: "row", justifyContent: "space-between" },
  cardId: { fontSize: 12, fontFamily: "monospace", color: colors.primaryLight },
  badge: { fontSize: 11, fontWeight: "800" },
  name: { fontSize: 18, fontWeight: "700", color: colors.text, marginTop: 6 },
  phase: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  approveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.success,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  approveText: { fontSize: 12, fontWeight: "700", color: "#fff" },
  waBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#25D366",
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  warning: { fontSize: 12, color: colors.warning, marginTop: 8, lineHeight: 16 },
});
