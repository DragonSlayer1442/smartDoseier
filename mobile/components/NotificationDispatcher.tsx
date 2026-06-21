import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Dossier } from "@/lib/api";
import { sendDossierWhatsApp } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

interface NotificationDispatcherProps {
  dossier: Dossier;
}

const DEMO_PHONE = "+355688446464";

export function NotificationDispatcher({ dossier }: NotificationDispatcherProps) {
  const [sending, setSending] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const missing = dossier.documents.filter((d) => d.status === "Missing");
  const pending = dossier.documents.filter((d) => d.status === "PendingReview");

  const preview = [
    `Dosja: ${dossier.dossier_id}`,
    `Faza: ${dossier.phase_name}`,
    missing.length ? `Mungojnë: ${missing.map((d) => d.document_name).join(", ")}` : null,
    pending.length ? `Në pritje: ${pending.map((d) => d.document_name).join(", ")}` : null,
    dossier.ai_engine_metadata.next_step_action,
  ]
    .filter(Boolean)
    .join("\n");

  async function handleSendWhatsApp() {
    setSending(true);
    setLastResult(null);
    try {
      const res = await sendDossierWhatsApp(dossier.dossier_id, DEMO_PHONE);
      const mode = res.whatsapp?.mode;
      const msg =
        mode === "twilio_whatsapp"
          ? `WhatsApp u dërgua te ${res.phone}!`
          : mode === "twilio_sms_fallback"
            ? `WhatsApp nuk aktiv — mesazhi u dërgua me SMS te ${res.phone}`
            : `Simulim te ${res.phone}`;
      setLastResult(msg);
      Alert.alert("WhatsApp", msg);
    } catch (e) {
      Alert.alert("Gabim", e instanceof Error ? e.message : "Dërgimi dështoi");
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="logo-whatsapp" size={22} color={colors.success} />
        <Text style={styles.title}>Njoftim WhatsApp</Text>
      </View>
      <Text style={styles.sub}>
        Njoftime status dosjeje (Messaging API). OTP përdor Verify — jo këtë kanal.
      </Text>

      <View style={styles.draft}>
        <Text style={styles.draftLabel}>Mesazhi automatik</Text>
        <Text style={styles.draftBody}>{preview}</Text>
      </View>

      <TouchableOpacity style={styles.sendBtn} onPress={handleSendWhatsApp} disabled={sending}>
        {sending ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="logo-whatsapp" size={18} color="#fff" />
            <Text style={styles.sendText}>Dërgo WhatsApp te {DEMO_PHONE}</Text>
          </>
        )}
      </TouchableOpacity>

      {lastResult && (
        <View style={styles.sent}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={styles.sentText}>{lastResult}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  title: { fontSize: 15, fontWeight: "700", color: colors.text },
  sub: { fontSize: 12, color: colors.textSecondary, lineHeight: 18, marginBottom: 4 },
  mono: { fontFamily: "monospace", fontWeight: "700", color: colors.primary },
  note: { fontSize: 11, color: colors.textMuted, fontStyle: "italic", marginBottom: spacing.md },
  draft: { backgroundColor: colors.bgMuted, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  draftLabel: { fontSize: 11, color: colors.textMuted, fontWeight: "600", marginBottom: 6 },
  draftBody: { fontSize: 13, color: colors.text, lineHeight: 20 },
  sendBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#25D366",
    borderRadius: radius.md,
    paddingVertical: 14,
  },
  sendText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  sent: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.sm },
  sentText: { fontSize: 12, color: colors.success, fontWeight: "600", flex: 1 },
});
