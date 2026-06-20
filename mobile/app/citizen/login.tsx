import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { login, fetchCitizenDossiers } from "@/lib/api";
import { useCitizenAuth } from "@/context/CitizenAuth";
import { colors, spacing, radius } from "@/constants/theme";

export default function CitizenLoginScreen() {
  const router = useRouter();
  const { login: setSession } = useCitizenAuth();
  const [nid, setNid] = useState("J40115022K");
  const [password, setPassword] = useState("citizen123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    setLoading(true);
    setError(null);
    try {
      const res = await login(nid.trim(), password);
      if (res.role !== "citizen") {
        setError("Ky llogari nuk është qytetar");
        return;
      }
      const dossiers = await fetchCitizenDossiers(nid.trim());
      setSession({
        name: res.name,
        nid: nid.trim(),
        dossierIds: dossiers.map((d) => d.dossier_id),
      });
      router.replace("/citizen/track");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gabim hyrjeje");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={styles.wrap}>
          <TouchableOpacity style={styles.back} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="person" size={28} color={colors.primary} />
            </View>
            <Text style={styles.title}>Citizen Login</Text>
            <Text style={styles.sub}>You will only see dossiers linked to your NID</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>National ID (NID)</Text>
            <TextInput
              style={styles.input}
              value={nid}
              onChangeText={setNid}
              autoCapitalize="characters"
              placeholder="J40115022K"
              placeholderTextColor={colors.textMuted}
            />
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="citizen123"
              placeholderTextColor={colors.textMuted}
            />
            {error && <Text style={styles.error}>{error}</Text>}
            <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Sign in</Text>
              )}
            </TouchableOpacity>
            <Text style={styles.demo}>
              Demo: NID J40115022K (Sokol Rama) · password: citizen123
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: spacing.lg },
  back: { marginBottom: spacing.md },
  header: { alignItems: "center", marginBottom: spacing.xl },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  title: { fontSize: 24, fontWeight: "800", color: colors.text },
  sub: { fontSize: 14, color: colors.textSecondary, marginTop: 4, textAlign: "center" },
  form: { gap: spacing.sm },
  label: { fontSize: 13, fontWeight: "600", color: colors.textSecondary, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text,
    fontSize: 16,
  },
  error: { color: colors.error, fontSize: 13 },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  demo: { fontSize: 12, color: colors.textMuted, textAlign: "center", marginTop: spacing.lg, lineHeight: 18 },
});
