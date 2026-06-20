import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter, Link } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Screen } from "@/components/Screen";
import { useAdminAuth } from "@/context/AdminAuth";
import { colors, spacing, radius } from "@/constants/theme";

export default function AdminPinScreen() {
  const router = useRouter();
  const { authenticate, authenticateBiometric } = useAdminAuth();
  const [pin, setPin] = useState("");

  async function tryBiometric() {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    if (!compatible) {
      Alert.alert("Biometria", "Përdorni PIN demo: 1234");
      return;
    }
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!enrolled) {
      Alert.alert("Biometria", "Asnjë biometri e regjistruar. PIN: 1234");
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Verifikoni identitetin e drejtuesit",
      fallbackLabel: "Përdor PIN",
    });
    if (result.success) {
      authenticateBiometric();
      router.replace("/admin/(tabs)/dossiers");
    }
  }

  function tryPin() {
    if (authenticate(pin)) {
      router.replace("/admin/(tabs)/dossiers");
    } else {
      Alert.alert("PIN i pasaktë", "Për demo përdorni: 1234");
      setPin("");
    }
  }

  return (
    <Screen>
      <LinearGradient colors={[colors.ink, colors.inkLight]} style={styles.wrap}>
        <Link href="/" asChild>
          <TouchableOpacity style={styles.homeLink}>
            <Ionicons name="home-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </Link>

        <View style={styles.iconWrap}>
          <Ionicons name="shield-checkmark" size={48} color={colors.bureauRed} />
        </View>
        <Text style={styles.title}>Akses i Drejtuesit</Text>
        <Text style={styles.subtitle}>
          Miratime të shpejta në lëvizje — verifikim biometrik ose PIN institucional
        </Text>

        <TouchableOpacity style={styles.bioBtn} onPress={tryBiometric} activeOpacity={0.85}>
          <Ionicons name="finger-print" size={24} color={colors.paper} />
          <Text style={styles.bioText}>Verifiko me Biometri</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ose PIN</Text>
          <View style={styles.dividerLine} />
        </View>

        <TextInput
          style={styles.input}
          value={pin}
          onChangeText={setPin}
          keyboardType="number-pad"
          secureTextEntry
          placeholder="••••"
          placeholderTextColor={colors.textMuted}
          maxLength={4}
        />
        <TouchableOpacity style={styles.pinBtn} onPress={tryPin}>
          <Text style={styles.pinText}>Hyr në Panel</Text>
        </TouchableOpacity>

        <Text style={styles.hint}>Demo PIN: 1234</Text>
      </LinearGradient>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: spacing.xl, justifyContent: "center" },
  homeLink: { position: "absolute", top: 16, left: spacing.lg },
  iconWrap: {
    alignSelf: "center",
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.bureauRed + "20",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  title: { fontSize: 26, fontWeight: "800", color: colors.paper, textAlign: "center" },
  subtitle: { fontSize: 14, color: colors.textSecondary, textAlign: "center", marginTop: 8, lineHeight: 20, marginBottom: spacing.xl },
  bioBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.bureauRed,
    borderRadius: radius.lg,
    paddingVertical: 18,
  },
  bioText: { fontSize: 16, fontWeight: "700", color: colors.paper },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: spacing.lg, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.inkMuted },
  dividerText: { fontSize: 12, color: colors.textMuted, fontWeight: "600" },
  input: {
    backgroundColor: colors.inkLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    color: colors.paper,
    fontSize: 28,
    textAlign: "center",
    letterSpacing: 12,
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  pinBtn: {
    backgroundColor: colors.terracotta,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  pinText: { fontSize: 16, fontWeight: "700", color: colors.paper },
  hint: { textAlign: "center", color: colors.textMuted, fontSize: 12, marginTop: spacing.lg },
});
