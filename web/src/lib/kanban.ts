import { EKB_PHASES, SHP_PHASES } from "@/lib/utils";

export const KANBAN_COLUMNS = [
  "Created",
  "Verification",
  "Valuation",
  "Approval",
  "Compensation",
  "Completed",
] as const;

export type KanbanColumn = (typeof KANBAN_COLUMNS)[number];

/** Map dossier phase → kanban column (respects EKB 7 vs SHP 8 phases). */
export function getKanbanColumn(phase: number, procedureType: string): KanbanColumn {
  const isEkb = procedureType.includes("EKB");
  if (isEkb) {
    if (phase >= 7) return "Completed";
    if (phase === 6) return "Compensation";
    if (phase === 5) return "Approval";
    if (phase === 4) return "Valuation";
    if (phase === 3) return "Verification";
    return "Created";
  }
  if (phase >= 7) return "Completed";
  if (phase === 6) return "Compensation";
  if (phase === 5) return "Approval";
  if (phase === 4) return "Valuation";
  if (phase === 3) return "Verification";
  return "Created";
}

/** Map kanban column → representative phase number for that procedure. */
export function phaseForColumn(column: KanbanColumn, procedureType: string): number {
  const isEkb = procedureType.includes("EKB");
  const map: Record<KanbanColumn, number> = isEkb
    ? { Created: 2, Verification: 3, Valuation: 4, Approval: 5, Compensation: 6, Completed: 7 }
    : { Created: 2, Verification: 3, Valuation: 4, Approval: 5, Compensation: 6, Completed: 8 };
  return map[column];
}

export function phaseNameFor(procedureType: string, phase: number): string {
  const phases = procedureType.includes("EKB") ? EKB_PHASES : SHP_PHASES;
  return phases[phase - 1] ?? "E panjohur";
}

export function columnLabel(col: KanbanColumn): string {
  const labels: Record<KanbanColumn, string> = {
    Created: "Created · Faza 1–2",
    Verification: "Verification · Faza 3",
    Valuation: "Valuation · Faza 4",
    Approval: "Approval · Faza 5",
    Compensation: "Compensation · Faza 6",
    Completed: "Completed · Final",
  };
  return labels[col];
}
