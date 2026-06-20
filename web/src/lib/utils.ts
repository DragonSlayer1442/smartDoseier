import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const EKB_PHASES = [
  "Njoftimi Publik",
  "Dorëzimi i Aplikimit",
  "Verifikimi Ligjor",
  "Llogaritja e Vlerës",
  "Miratimi Hierarkik",
  "Kontrata & Pagesa",
  "Regjistrimi Final",
];

export const SHP_PHASES = [
  "Identifikimi i Nevojës",
  "VKM Interesi Publik",
  "Inventarizimi",
  "Vlerësimi Teknik",
  "Akti i Rivlerësimit",
  "Afati Njoftimit/Ankimimit",
  "Gjykata Administrative",
  "Regjistrimi Kadastral",
];

export function getPhases(procedureType: string): string[] {
  return procedureType.includes("EKB") ? EKB_PHASES : SHP_PHASES;
}

export function urgencyColor(level: string): string {
  switch (level) {
    case "CRITICAL":
      return "bg-red-500/20 text-red-300 border-red-500/40";
    case "HIGH":
      return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    case "MEDIUM":
      return "bg-yellow-500/20 text-yellow-200 border-yellow-500/30";
    default:
      return "bg-slate-500/20 text-slate-300 border-slate-500/30";
  }
}
