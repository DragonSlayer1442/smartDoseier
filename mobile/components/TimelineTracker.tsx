import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Dossier } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

const EKB = ["Njoftim", "Aplikim", "Verifikim", "Vlerësim", "Miratim", "Kontratë", "Regjistrim"];
const SHP = ["Nevoja", "VKM", "Inventar", "Teknik", "Rivlerësim", "Ankim", "Gjykatë", "Kadastër"];

interface TimelineTrackerProps {
  dossier: Dossier;
}

export function TimelineTracker({ dossier }: TimelineTrackerProps) {
  const phases = dossier.procedure_type.includes("EKB") ? EKB : SHP;
  const current = dossier.current_phase;

  return (
    <View style={styles.container}>
      {phases.map((label, idx) => {
        const phaseNum = idx + 1;
        const done = phaseNum < current;
        const active = phaseNum === current;
        const history = dossier.workflow_history.find((h) => h.phase === phaseNum);

        return (
          <View key={label} style={styles.step}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.dot,
                  done && styles.dotDone,
                  active && styles.dotActive,
                ]}
              >
                {done ? (
                  <Ionicons name="checkmark" size={12} color={colors.paper} />
                ) : (
                  <Text style={[styles.dotNum, active && styles.dotNumActive]}>{phaseNum}</Text>
                )}
              </View>
              {idx < phases.length - 1 && (
                <View style={[styles.line, done && styles.lineDone]} />
              )}
            </View>
            <View style={[styles.card, active && styles.cardActive]}>
              <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
              {history && (
                <Text style={styles.meta}>
                  {history.status} · {history.date}
                </Text>
              )}
              {active && (
                <View style={styles.nowBadge}>
                  <Text style={styles.nowText}>KU JENI TANI</Text>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: spacing.sm },
  step: { flexDirection: "row", marginBottom: spacing.sm },
  rail: { width: 36, alignItems: "center" },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.inkMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.inkLight,
  },
  dotDone: { backgroundColor: colors.sage, borderColor: colors.sage },
  dotActive: { backgroundColor: colors.terracotta, borderColor: colors.terracottaLight },
  dotNum: { fontSize: 11, fontWeight: "700", color: colors.textMuted },
  dotNumActive: { color: colors.paper },
  line: { flex: 1, width: 2, backgroundColor: colors.inkMuted, minHeight: 24 },
  lineDone: { backgroundColor: colors.sage },
  card: {
    flex: 1,
    marginLeft: spacing.sm,
    backgroundColor: colors.inkLight,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  cardActive: {
    borderColor: colors.terracotta + "60",
    backgroundColor: colors.inkMuted,
  },
  label: { fontSize: 15, fontWeight: "600", color: colors.textSecondary },
  labelActive: { color: colors.paper },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  nowBadge: {
    alignSelf: "flex-start",
    marginTop: 8,
    backgroundColor: colors.terracotta + "25",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  nowText: { fontSize: 10, fontWeight: "800", color: colors.terracotta, letterSpacing: 1 },
});
