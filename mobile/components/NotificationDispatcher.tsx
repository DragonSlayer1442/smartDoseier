import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Dossier } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

interface NotificationDispatcherProps {
  dossier: Dossier;
}

export function NotificationDispatcher({ dossier }: NotificationDispatcherProps) {
  const [channel, setChannel] = useState<"sms" | "whatsapp" | null>(null);

  const sms = `Dosja Inteligjente: ${dossier.dossier_id} — Faza "${dossier.phase_name}". ${dossier.ai_engine_metadata.next_step_action} Gjurmo: https://smartdossier.local/track/${dossier.dossier_id}`;

  const wa = `*Dosja Inteligjente*\n\nPërshëndetje ${dossier.applicant.full_name},\n\nDosja *${dossier.dossier_id}* është në: *${dossier.phase_name}*.\n\n⚠️ ${dossier.ai_engine_metadata.process_bottleneck_warning}\n\n👉 ${dossier.ai_engine_metadata.next_step_action}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Njoftim Multi-Kanal</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.chip, channel === "sms" && styles.chipOn]}
          onPress={() => setChannel("sms")}
        >
          <Ionicons name="phone-portrait" size={18} color={channel === "sms" ? colors.paper : colors.textSecondary} />
          <Text style={[styles.chipText, channel === "sms" && styles.chipTextOn]}>SMS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, channel === "whatsapp" && styles.chipOn]}
          onPress={() => setChannel("whatsapp")}
        >
          <Ionicons name="logo-whatsapp" size={18} color={channel === "whatsapp" ? colors.paper : colors.textSecondary} />
          <Text style={[styles.chipText, channel === "whatsapp" && styles.chipTextOn]}>WhatsApp</Text>
        </TouchableOpacity>
      </View>
      {channel && (
        <View style={styles.draft}>
          <Text style={styles.draftLabel}>Draft i personalizuar</Text>
          <Text style={styles.draftBody}>{channel === "sms" ? sms : wa}</Text>
          <View style={styles.sent}>
            <Ionicons name="checkmark-circle" size={16} color={colors.sage} />
            <Text style={styles.sentText}>Gati për dërgim (simulim)</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.inkLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.inkMuted,
    marginBottom: spacing.lg,
  },
  title: { fontSize: 14, fontWeight: "700", color: colors.textSecondary, marginBottom: spacing.md },
  row: { flexDirection: "row", gap: spacing.sm },
  chip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: colors.inkMuted,
    borderWidth: 1,
    borderColor: colors.inkLight,
  },
  chipOn: { backgroundColor: colors.terracotta, borderColor: colors.terracottaLight },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.textSecondary },
  chipTextOn: { color: colors.paper },
  draft: { marginTop: spacing.md },
  draftLabel: { fontSize: 11, color: colors.textMuted, marginBottom: 6, fontWeight: "600" },
  draftBody: { fontSize: 13, color: colors.paper, lineHeight: 20 },
  sent: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.md },
  sentText: { fontSize: 12, color: colors.sage, fontWeight: "600" },
});
