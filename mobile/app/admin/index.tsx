import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { LoginShell } from "@/components/LoginShell";
import { sendOtp, verifyOtp } from "@/lib/api";
import { useAdminAuth } from "@/context/AdminAuth";
import { colors, spacing, radius } from "@/constants/theme";

const DEMO_ADMIN_PHONE = "+355688446464";

export default function AdminPinScreen() {
  const router = useRouter();
  const { authenticateOtp } = useAdminAuth();
  const [phone, setPhone] = useState(DEMO_ADMIN_PHONE);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"phone" | "code">("phone");

  async function requestOtp() {
    setLoading(true);
    setCode("");
    setSessionId(null);
    try {
      const res = await sendOtp(phone.trim(), "admin_2fa");
      setSessionId(res.session_id);
      setDemoCode(res.demo_code ?? null);
      setStep("code");
      if (res.demo_code) {
        Alert.alert("OTP (Simulim)", `Demo kod: ${res.demo_code}`);
      } else {
        Alert.alert("OTP u dërgua", `Kontrolloni SMS te ${res.phone}`);
      }
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Dështoi dërgimi OTP");
    } finally {
      setLoading(false);
    }
  }

  async function confirmOtp() {
    if (!sessionId) return;
    setLoading(true);
    try {
      const res = await verifyOtp(sessionId, code.trim());
      if (res.role !== "admin") {
        Alert.alert("Gabim", "Ky numër nuk është i autorizuar si administrator");
        return;
      }
      authenticateOtp(res.token, res.phone ?? phone);
      router.replace("/admin/(tabs)/dossiers");
    } catch (e) {
      Alert.alert("OTP i pasaktë", e instanceof Error ? e.message : "Provoni përsëri");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["top"]} style={{ backgroundColor: "#0F172A" }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <LoginShell
          badge="Zyrtar"
          icon="shield-checkmark"
          iconColor="#F87171"
          title="Verifikim 2FA"
          subtitle="OTP me SMS — shtresë sigurie për zyrtarët e qeverisë."
          showBack
        >
          {step === "phone" ? (
            <>
              <Text style={styles.label}>Numri i telefonit institucional</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="+355691234567"
                placeholderTextColor={colors.textMuted}
              />
              <TouchableOpacity style={styles.btn} onPress={requestOtp} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : (
                  <Text style={styles.btnText}>Dërgo kodin OTP</Text>
                )}
              </TouchableOpacity>
              <Text style={styles.hint}>Demo admin: {DEMO_ADMIN_PHONE}</Text>
            </>
          ) : (
            <>
              <Text style={styles.label}>Shkruani kodin 6-shifror</Text>
              {demoCode && (
                <TouchableOpacity style={styles.demoBox} activeOpacity={0.9}>
                  <Text style={styles.demoLabel}>Simulim SMS — Kodi:</Text>
                  <Text style={styles.demoCode}>{demoCode}</Text>
                </TouchableOpacity>
              )}
              <TextInput
                style={[styles.input, styles.codeInput]}
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="000000"
                placeholderTextColor={colors.textMuted}
              />
              <TouchableOpacity style={styles.btn} onPress={confirmOtp} disabled={loading || code.length < 6}>
                {loading ? <ActivityIndicator color="#fff" /> : (
                  <Text style={styles.btnText}>Verifiko & Hyr</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setStep("phone"); setCode(""); setSessionId(null); }}>
                <Text style={styles.link}>Dërgo kod të ri</Text>
              </TouchableOpacity>
            </>
          )}
        </LoginShell>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginBottom: 8, letterSpacing: 0.5, textTransform: "uppercase" },
  input: {
    backgroundColor: colors.bgMuted,
    borderRadius: radius.lg,
    padding: spacing.md,
    color: colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  codeInput: { fontSize: 28, textAlign: "center", letterSpacing: 8, fontWeight: "700" },
  btn: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    marginBottom: spacing.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  btnText: { fontSize: 16, fontWeight: "700", color: "#fff" },
  hint: { textAlign: "center", color: colors.textMuted, fontSize: 12, marginTop: spacing.md },
  demoBox: { backgroundColor: colors.warningSoft, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, alignItems: "center", borderWidth: 1, borderColor: "#FDE68A" },
  demoLabel: { fontSize: 12, color: colors.warning, fontWeight: "600" },
  demoCode: { fontSize: 32, fontWeight: "900", color: colors.text, letterSpacing: 6, marginTop: 4 },
  link: { textAlign: "center", color: colors.primary, fontWeight: "600", marginTop: spacing.sm },
});
