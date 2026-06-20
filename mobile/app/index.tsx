import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { Link } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { colors, spacing, radius } from "@/constants/theme";
import { getApiDisplayUrl } from "@/lib/config";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  return (
    <Screen edges={["top", "bottom"]}>
      <LinearGradient
        colors={[colors.ink, colors.inkLight, colors.ink]}
        style={styles.gradient}
      >
        {/* Decorative stamp */}
        <View style={styles.stamp}>
          <Text style={styles.stampText}>DI</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>INNOVATION4ALBANIA · 2026</Text>
          <Text style={styles.title}>Dosja{"\n"}Inteligjente</Text>
          <Text style={styles.subtitle}>
            Transparencë dixhitale për procedurat e pronës — nga sporteli te qytetari.
          </Text>
        </View>

        <View style={styles.cards}>
          <Link href="/citizen/scan" asChild>
            <TouchableOpacity style={styles.card} activeOpacity={0.9}>
              <View style={[styles.cardIcon, { backgroundColor: colors.sage + "30" }]}>
                <Ionicons name="qr-code" size={28} color={colors.sageLight} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Pamja e Qytetarit</Text>
                <Text style={styles.cardDesc}>
                  Skano QR · Ndiq dosjen · Shpjegime AI në gjuhë të thjeshtë
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          </Link>

          <Link href="/admin" asChild>
            <TouchableOpacity style={styles.card} activeOpacity={0.9}>
              <View style={[styles.cardIcon, { backgroundColor: colors.bureauRed + "25" }]}>
                <Ionicons name="shield-checkmark" size={28} color={colors.bureauRed} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Paneli i Drejtuesit</Text>
                <Text style={styles.cardDesc}>
                  Miratime mobile · Skanim dokumentesh · Njoftime urgjente
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          </Link>
        </View>

        <View style={styles.footer}>
          <View style={styles.statusDot} />
          <Text style={styles.footerText}>API: {getApiDisplayUrl()}</Text>
        </View>
      </LinearGradient>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1, paddingHorizontal: spacing.lg },
  stamp: {
    position: "absolute",
    top: 60,
    right: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.terracotta + "50",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-12deg" }],
  },
  stampText: { fontSize: 18, fontWeight: "900", color: colors.terracotta, letterSpacing: 2 },
  hero: { paddingTop: spacing.xxl + 20, paddingBottom: spacing.xl },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.terracotta,
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: width > 380 ? 42 : 36,
    fontWeight: "900",
    color: colors.paper,
    lineHeight: width > 380 ? 48 : 42,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    marginTop: spacing.md,
    maxWidth: 320,
  },
  cards: { gap: spacing.md },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.inkLight,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.inkMuted,
    gap: spacing.md,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: "700", color: colors.paper },
  cardDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 4, lineHeight: 18 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: "auto",
    paddingBottom: spacing.lg,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.sage },
  footerText: { fontSize: 11, color: colors.textMuted, fontFamily: "monospace" },
});
