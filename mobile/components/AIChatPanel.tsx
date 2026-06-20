import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { postChat } from "@/lib/api";
import { colors, spacing, radius } from "@/constants/theme";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatPanelProps {
  dossierId?: string;
  dossierName?: string;
  placeholder?: string;
  quickPrompts?: string[];
}

export function AIChatPanel({
  dossierId,
  dossierName,
  placeholder = "Pyetni për dosjen tuaj...",
  quickPrompts = [],
}: AIChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, loading]);

  async function send(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setLoading(true);
    try {
      const res = await postChat(msg, dossierId);
      setMessages((prev) => [...prev, { role: "assistant", content: res.response }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: e instanceof Error ? e.message : "Gabim i panjohur",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      {dossierId && (
        <View style={styles.contextBar}>
          <Ionicons name="document-text" size={14} color={colors.terracotta} />
          <Text style={styles.contextText}>
            {dossierName ? `${dossierName} · ` : ""}{dossierId}
          </Text>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 && (
          <View style={styles.empty}>
            <View style={styles.aiIcon}>
              <Ionicons name="sparkles" size={28} color={colors.terracotta} />
            </View>
            <Text style={styles.emptyTitle}>Asistenti Dosja Inteligjente</Text>
            <Text style={styles.emptyDesc}>
              Përgjigjet bazohen në të dhënat reale të dosjes dhe ligjin shqiptar të pronës.
            </Text>
            {quickPrompts.length > 0 && (
              <View style={styles.prompts}>
                {quickPrompts.map((p) => (
                  <TouchableOpacity key={p} style={styles.promptChip} onPress={() => send(p)}>
                    <Text style={styles.promptText}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}
        {messages.map((msg, i) => (
          <View
            key={i}
            style={[styles.bubble, msg.role === "user" ? styles.userBubble : styles.aiBubble]}
          >
            {msg.role === "assistant" && (
              <Ionicons name="sparkles" size={12} color={colors.terracotta} style={styles.bubbleIcon} />
            )}
            <Text style={[styles.bubbleText, msg.role === "user" && styles.userText]}>
              {msg.content}
            </Text>
          </View>
        ))}
        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={colors.terracotta} size="small" />
            <Text style={styles.loadingText}>Duke analizuar...</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || loading) && styles.sendDisabled]}
          onPress={() => send()}
          disabled={!input.trim() || loading}
        >
          <Ionicons name="arrow-up" size={20} color={colors.ink} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  contextBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.inkLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.inkMuted,
  },
  contextText: { fontSize: 12, color: colors.textSecondary, fontFamily: "monospace" },
  messages: { flex: 1 },
  messagesContent: { padding: spacing.lg, paddingBottom: spacing.sm },
  empty: { alignItems: "center", paddingTop: spacing.xl },
  aiIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.inkLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.terracotta + "40",
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.paper },
  emptyDesc: { fontSize: 14, color: colors.textSecondary, textAlign: "center", marginTop: 8, lineHeight: 20, paddingHorizontal: 16 },
  prompts: { marginTop: spacing.lg, gap: 8, width: "100%" },
  promptChip: {
    backgroundColor: colors.inkLight,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  promptText: { fontSize: 14, color: colors.paper },
  bubble: {
    maxWidth: "88%",
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  userBubble: { alignSelf: "flex-end", backgroundColor: colors.terracotta },
  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: colors.inkLight,
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  bubbleIcon: { marginBottom: 4 },
  bubbleText: { fontSize: 15, lineHeight: 22, color: colors.paper },
  userText: { color: colors.ink, fontWeight: "500" },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  loadingText: { fontSize: 13, color: colors.textSecondary },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: spacing.md,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.inkMuted,
    backgroundColor: colors.ink,
  },
  input: {
    flex: 1,
    backgroundColor: colors.inkLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.paper,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.inkMuted,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.terracotta,
    alignItems: "center",
    justifyContent: "center",
  },
  sendDisabled: { opacity: 0.4 },
});
