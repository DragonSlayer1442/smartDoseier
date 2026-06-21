import { Redirect, Tabs } from "expo-router";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useCitizenAuth } from "@/context/CitizenAuth";
import { fetchNotifications } from "@/lib/api";
import { filterCitizenNotifications } from "@/lib/citizenNotifications";
import { colors } from "@/constants/theme";

export default function CitizenTabsLayout() {
  const { session } = useCitizenAuth();
  const [unreadBadge, setUnreadBadge] = useState<number | undefined>();

  useEffect(() => {
    if (!session) {
      setUnreadBadge(undefined);
      return;
    }

    async function poll() {
      try {
        const all = await fetchNotifications(true);
        const count = filterCitizenNotifications(all, session!.dossierIds).length;
        setUnreadBadge(count > 0 ? count : undefined);
      } catch {
        setUnreadBadge(undefined);
      }
    }

    poll();
    const interval = setInterval(poll, 15000);
    return () => clearInterval(interval);
  }, [session?.nid, session?.dossierIds.join(",")]);

  if (!session) {
    return <Redirect href="/citizen/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgCard,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="track"
        options={{
          title: "Dosja",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Njoftime",
          tabBarBadge: unreadBadge,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profili",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="help"
        options={{
          title: "Ndihmë AI",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sparkles" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
