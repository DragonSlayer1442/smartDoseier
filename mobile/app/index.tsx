import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { colors, spacing, radius } from "@/constants/theme";
import { getApiDisplayUrl } from "@/lib/config";

export default function HomeScreen() {
  return (
    <Screen edges={["top", "bottom"]}>
      <View style={styles.wrap}>
        <View style={styles.hero}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>PF</Text>
          </View>
          <Text style={styles.title}>PropertyFlow AI</Text>
          <Text style={styles.subtitle}>
            Track your property dossier or manage cases as an official
          </Text>
        </View>

        <View style={styles.cards}>
          <Link href="/citizen/login" asChild>
            <TouchableOpacity style={styles.card} activeOpacity={0.85}>
              <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="person" size={26} color={colors.primary} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>I'm a Citizen</Text>
                <Text style={styles.cardDesc}>
                  Log in with your NID to see only your dossier, upload documents, and get AI help
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </Link>

          <Link href="/citizen/scan" asChild>
            <TouchableOpacity style={styles.card} activeOpacity={0.85}>
              <View style={[styles.iconWrap, { backgroundColor: colors.successSoft }]}>
                <Ionicons name="qr-code" size={26} color={colors.success} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>Scan QR Code</Text>
                <Text style={styles.cardDesc}>
                  No login — scan the QR on your official letter to open your dossier
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </Link>

          <Link href="/admin" asChild>
            <TouchableOpacity style={[styles.card, styles.adminCard]} activeOpacity={0.85}>
              <View style={[styles.iconWrap, { backgroundColor: colors.errorSoft }]}>
                <Ionicons name="shield-checkmark" size={26} color={colors.error} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>Government Official</Text>
                <Text style={styles.cardDesc}>Approve documents, notifications, all dossiers</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </Link>
        </View>

        <Text style={styles.footer}>Server: {getApiDisplayUrl()}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  hero: { alignItems: "center", paddingTop: spacing.xl, paddingBottom: spacing.lg },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  logoText: { fontSize: 22, fontWeight: "900", color: "#fff" },
  title: { fontSize: 26, fontWeight: "800", color: colors.text },
  subtitle: { fontSize: 15, color: colors.textSecondary, textAlign: "center", marginTop: 8, lineHeight: 22, maxWidth: 300 },
  cards: { gap: spacing.md, flex: 1 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  adminCard: { marginTop: spacing.sm },
  iconWrap: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  cardDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 4, lineHeight: 18 },
  footer: { fontSize: 11, color: colors.textMuted, textAlign: "center", fontFamily: "monospace" },
});
