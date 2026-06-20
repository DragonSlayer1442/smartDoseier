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
      return "bg-red-50 text-red-700 border-red-200";
    case "HIGH":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "MEDIUM":
      return "bg-yellow-50 text-yellow-800 border-yellow-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}
