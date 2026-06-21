import { useCallback, useEffect, useState } from "react";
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
import {
  fetchNotifications,
  markNotificationRead,
  type Notification,
} from "@/lib/api";
import { useCitizenAuth } from "@/context/CitizenAuth";
import {
  filterCitizenNotifications,
  notificationIcon,
} from "@/lib/citizenNotifications";
import { colors, spacing, radius } from "@/constants/theme";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function formatWhen(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString("sq-AL", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export default function CitizenNotificationsScreen() {
  const router = useRouter();
  const { session } = useCitizenAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastCount, setLastCount] = useState(0);

  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    try {
      const all = await fetchNotifications(false);
      const mine = filterCitizenNotifications(all, session.dossierIds);
      setItems(mine);

      const unread = mine.filter((n) => !n.read);
      if (unread.length > lastCount && lastCount > 0 && unread[0]) {
        const latest = unread[0];
        await Notifications.scheduleNotificationAsync({
          content: {
            title: latest.title,
            body: latest.message,
            data: { dossierId: latest.dossier_id },
          },
          trigger: null,
        });
      }
      setLastCount(unread.length);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [session, lastCount]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, [load]);

  async function openNotification(n: Notification) {
    if (!n.read) {
      try {
        await markNotificationRead(n.id);
        setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      } catch {
        /* ignore */
      }
    }
    router.push(`/citizen/track/${n.dossier_id}`);
  }

  const unread = items.filter((n) => !n.read).length;

  return (
    <Screen edges={["top"]}>
      <Header
        title="Njoftimet"
        subtitle={unread > 0 ? `${unread} të palexuara` : "Të gjitha të lexuara"}
      />

      {loading && items.length === 0 ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="notifications-off-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Asnjë njoftim</Text>
          <Text style={styles.emptyText}>
            Kur ngarkoni dokumente ose zyrtari i miraton, njoftimet shfaqen këtu.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />
          }
        >
          {items.map((n) => (
            <TouchableOpacity
              key={n.id}
              style={[styles.card, !n.read && styles.cardUnread]}
              onPress={() => openNotification(n)}
              activeOpacity={0.85}
            >
              <View style={[styles.iconWrap, !n.read && styles.iconWrapUnread]}>
                <Ionicons name={notificationIcon(n.type)} size={22} color={colors.primary} />
              </View>
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.title}>{n.title}</Text>
                  {!n.read && <View style={styles.dot} />}
                </View>
                <Text style={styles.message}>{n.message}</Text>
                <Text style={styles.meta}>
                  {n.dossier_id} · {formatWhen(n.created_at)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.text },
  emptyText: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20 },
  list: { padding: spacing.lg, paddingBottom: 100, gap: spacing.sm },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardUnread: {
    borderColor: colors.primary + "40",
    backgroundColor: colors.primarySoft + "40",
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.bgMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapUnread: { backgroundColor: colors.primarySoft },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  title: { fontSize: 15, fontWeight: "700", color: colors.text, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  message: { fontSize: 13, color: colors.textSecondary, marginTop: 4, lineHeight: 18 },
  meta: { fontSize: 11, color: colors.textMuted, marginTop: 6, fontFamily: "monospace" },
});
