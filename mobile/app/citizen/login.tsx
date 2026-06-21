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
import { Screen } from "@/components/Screen";
import { LoginShell } from "@/components/LoginShell";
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
    <Screen edges={["top"]} style={{ backgroundColor: "#0F172A" }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <LoginShell
          badge="Qytetar"
          icon="person"
          title="Hyrje me NID"
          subtitle="Verifikim personal — pa OTP. Shikoni dosjen tuaj dhe ngarkoni dokumente."
        >
          <Text style={styles.label}>Numri Personal (NID)</Text>
          <TextInput
            style={styles.input}
            value={nid}
            onChangeText={setNid}
            autoCapitalize="characters"
            placeholder="J40115022K"
            placeholderTextColor={colors.textMuted}
          />
          <Text style={styles.label}>Fjalëkalimi</Text>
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
              <Text style={styles.btnText}>Hyr në llogarinë tënde</Text>
            )}
          </TouchableOpacity>
          <Text style={styles.demo}>Demo: NID J40115022K · fjalëkalimi citizen123</Text>
        </LoginShell>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginTop: spacing.sm, marginBottom: 6, letterSpacing: 0.5, textTransform: "uppercase" },
  input: {
    backgroundColor: colors.bgMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text,
    fontSize: 16,
  },
  error: { color: colors.error, fontSize: 13, marginTop: spacing.sm },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.lg,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  demo: { fontSize: 12, color: colors.textMuted, textAlign: "center", marginTop: spacing.lg, lineHeight: 18 },
});
