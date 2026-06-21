import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, spacing, radius } from "@/constants/theme";

type Props = {
  title: string;
  subtitle: string;
  badge?: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  children: React.ReactNode;
  showBack?: boolean;
};

export function LoginShell({
  title,
  subtitle,
  badge,
  icon,
  iconColor = colors.primary,
  children,
  showBack = true,
}: Props) {
  const router = useRouter();

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#0F172A", "#1E1B4B", "#312E81"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} />

      {showBack && (
        <TouchableOpacity style={styles.back} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={22} color="rgba(255,255,255,0.85)" />
        </TouchableOpacity>
      )}

      <View style={styles.hero}>
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
        <View style={styles.iconRing}>
          <Ionicons name={icon} size={32} color={iconColor} />
        </View>
        <Text style={styles.welcome}>Welcome to Dossier</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <View style={styles.card}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: spacing.xl },
  glow: {
    position: "absolute",
    top: 80,
    alignSelf: "center",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(99,102,241,0.15)",
  } as ViewStyle,
  back: { position: "absolute", top: spacing.lg, left: spacing.lg, zIndex: 2 },
  hero: { alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  badge: {
    backgroundColor: "rgba(99,102,241,0.25)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: "#C7D2FE",
    textTransform: "uppercase",
  },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  welcome: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 2,
    color: "rgba(199,210,254,0.9)",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: { fontSize: 26, fontWeight: "800", color: "#fff", textAlign: "center" },
  subtitle: {
    fontSize: 14,
    color: "rgba(226,232,240,0.75)",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
    maxWidth: 300,
  },
  card: {
    flex: 1,
    marginTop: spacing.sm,
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingTop: spacing.xl,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
});
