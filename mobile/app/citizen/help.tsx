import { Screen, Header } from "@/components/Screen";
import { AIChatPanel } from "@/components/AIChatPanel";
import { useCitizen } from "@/context/CitizenContext";

export default function HelpScreen() {
  const { lastDossierId } = useCitizen();

  return (
    <Screen edges={["top"]}>
      <Header
        title="Ndihmë AI"
        subtitle="Asistent për procedurat e pronës"
        badge={lastDossierId ? "KONTEKST" : undefined}
        badgeColor="#3D6B59"
      />
      <AIChatPanel
        dossierId={lastDossierId ?? undefined}
        quickPrompts={
          lastDossierId
            ? [
                "Ku ndodhet dosja ime?",
                "Çfarë më mungon?",
                "Çfarë do të thotë faza aktuale?",
              ]
            : [
                "Çfarë është privatizimi EKB?",
                "Sa zgjat afati i ankimimit për shpronësimin?",
                "Ku ndodhet dosja DOS-2026-EKB-001?",
              ]
        }
      />
    </Screen>
  );
}
