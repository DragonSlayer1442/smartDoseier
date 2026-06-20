import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { postChat, type Dossier } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

interface PlainLanguageWidgetProps {
  dossier: Dossier;
}

export function PlainLanguageWidget({ dossier }: PlainLanguageWidgetProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  async function explain() {
    setLoading(true);
    setExpanded(true);
    try {
      const prompt = `Çfarë do të thotë kjo për një qytetar pa njohuri ligjore? Shpjego shkurt dhe qetësues në shqip: Faza "${dossier.phase_name}" për dosjen ${dossier.dossier_id}. ${dossier.ai_engine_metadata.process_bottleneck_warning}`;
      const res = await postChat(prompt, dossier.dossier_id);
      setExplanation(res.response);
    } catch (e) {
      setExplanation(e instanceof Error ? e.message : "Gabim lidhjeje");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={explain} disabled={loading} activeOpacity={0.85}>
        <Ionicons name="chatbubble-ellipses" size={22} color={colors.paper} />
        <Text style={styles.buttonText}>Çfarë do të thotë kjo?</Text>
        {loading && <ActivityIndicator color={colors.paper} size="small" />}
      </TouchableOpacity>
      {expanded && explanation && (
        <View style={styles.result}>
          <Text style={styles.resultLabel}>Shpjegim i thjeshtë</Text>
          <Text style={styles.resultText}>{explanation}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: spacing.md },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.sage,
    borderRadius: radius.lg,
    paddingVertical: 18,
    paddingHorizontal: spacing.lg,
  },
  buttonText: { fontSize: 16, fontWeight: "700", color: colors.paper },
  result: {
    marginTop: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  resultLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.sage,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  resultText: { fontSize: 15, color: colors.ink, lineHeight: 24 },
});
