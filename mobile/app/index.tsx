import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { FolderIntro } from "@/components/FolderIntro";
import { spacing, radius } from "@/constants/theme";

export default function HomeScreen() {
  return (
    <Screen edges={["top", "bottom"]} style={{ backgroundColor: "#0F172A" }}>
      <LinearGradient
        colors={["#0F172A", "#1E1B4B", "#312E81"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} />

      <View style={styles.wrap}>
        <View style={styles.hero}>
          <FolderIntro />
          <Text style={styles.eyebrow}>Dosja Inteligjente</Text>
          <Text style={styles.welcome}>Mirë se vini</Text>
          <Text style={styles.subtitle}>
            Dosja inteligjente për privatizimin e banesave dhe shpronësimin
          </Text>
        </View>

        <View style={styles.actions}>
          <Link href="/citizen/login" asChild>
            <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.88}>
              <Ionicons name="person" size={22} color="#fff" />
              <Text style={styles.primaryBtnText}>Hyr si Qytetar</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/admin" asChild>
            <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.88}>
              <Ionicons name="shield-checkmark" size={22} color="#FCA5A5" />
              <Text style={styles.secondaryBtnText}>Hyr si Zyrtar</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: "absolute",
    top: 80,
    alignSelf: "center",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(99,102,241,0.14)",
  },
  wrap: { flex: 1, paddingHorizontal: spacing.lg, justifyContent: "space-between", paddingBottom: spacing.xl },
  hero: { alignItems: "center", paddingTop: spacing.xxl },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2.5,
    color: "rgba(199,210,254,0.85)",
    textTransform: "uppercase",
    marginTop: spacing.lg,
  },
  welcome: { fontSize: 28, fontWeight: "800", color: "#fff", marginTop: 8, textAlign: "center" },
  subtitle: {
    fontSize: 15,
    color: "rgba(226,232,240,0.7)",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
    maxWidth: 300,
  },
  actions: { gap: spacing.md },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#4F46E5",
    borderRadius: radius.lg,
    paddingVertical: 18,
    shadowColor: "#4F46E5",
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  primaryBtnText: { fontSize: 17, fontWeight: "700", color: "#fff" },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: radius.lg,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.35)",
  },
  secondaryBtnText: { fontSize: 17, fontWeight: "700", color: "#FECACA" },
});
