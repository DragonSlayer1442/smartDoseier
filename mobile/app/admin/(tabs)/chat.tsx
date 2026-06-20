import { Screen, Header } from "@/components/Screen";
import { AIChatPanel } from "@/components/AIChatPanel";

export default function AdminChatScreen() {
  return (
    <Screen edges={["top"]}>
      <Header title="Asistenti AI" subtitle="Panel drejtuesi — të gjitha dosjet" />
      <AIChatPanel
        quickPrompts={[
          "Cilat dosje janë kritike?",
          "Analizo: ID: DOS-2026-EKB-001, Faza: 3",
          "Cilat dosje kanë afat ankimimi?",
          "Pse është bllokuar dosja EKB-101?",
        ]}
      />
    </Screen>
  );
}
