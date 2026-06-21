"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  FolderOpen,
  Clock,
  CheckCircle2,
  Sparkles,
  Landmark,
  FileSignature,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchDossiers, type Dossier } from "@/lib/api";
import { getKanbanColumn } from "@/lib/kanban";

type FolderDef = {
  id: string;
  label: string;
  desc: string;
  icon: typeof Building2;
  accent: string;
  iconBg: string;
  href: string;
};

const FOLDER_DEFS: FolderDef[] = [
  {
    id: "expropriation",
    label: "Shpronësimi (SHP)",
    desc: "Shteti merr pronën për interes publik",
    icon: Landmark,
    accent: "hover:border-amber-300 hover:shadow-amber-100",
    iconBg: "bg-amber-100 text-amber-700",
    href: "/dashboard?filter=SHP",
  },
  {
    id: "ekb",
    label: "Privatizimi (EKB)",
    desc: "Qytetari blen banesën nga shteti",
    icon: Building2,
    accent: "hover:border-indigo-300 hover:shadow-indigo-100",
    iconBg: "bg-indigo-100 text-indigo-700",
    href: "/dashboard?filter=EKB",
  },
  {
    id: "contracts",
    label: "Kontrata & Vendime",
    desc: "Gjenero kontrata sipas llojit të procedurës",
    icon: FileSignature,
    accent: "hover:border-violet-300 hover:shadow-violet-100",
    iconBg: "bg-violet-100 text-violet-700",
    href: "/contracts",
  },
  {
    id: "active",
    label: "Dosje Aktive",
    desc: "Të gjitha në proces",
    icon: FolderOpen,
    accent: "hover:border-blue-300 hover:shadow-blue-100",
    iconBg: "bg-blue-100 text-blue-700",
    href: "/dashboard",
  },
  {
    id: "delayed",
    label: "Raste të Vonuara",
    desc: "Urgjencë kritike & e lartë",
    icon: Clock,
    accent: "hover:border-red-300 hover:shadow-red-100",
    iconBg: "bg-red-100 text-red-700",
    href: "/dashboard?urgency=CRITICAL,HIGH",
  },
  {
    id: "completed",
    label: "Të Përfunduara",
    desc: "Regjistrim final",
    icon: CheckCircle2,
    accent: "hover:border-emerald-300 hover:shadow-emerald-100",
    iconBg: "bg-emerald-100 text-emerald-700",
    href: "/dashboard?column=Completed",
  },
  {
    id: "ai",
    label: "Qendra AI",
    desc: "Asistent & analitika inteligjente",
    icon: Sparkles,
    accent: "hover:border-fuchsia-300 hover:shadow-fuchsia-100",
    iconBg: "bg-fuchsia-100 text-fuchsia-700",
    href: "/command",
  },
];

function folderCount(dossiers: Dossier[], folderId: string): number {
  switch (folderId) {
    case "expropriation":
      return dossiers.filter((d) => d.procedure_type.includes("Shpron")).length;
    case "ekb":
      return dossiers.filter((d) => d.procedure_type.includes("EKB")).length;
    case "contracts":
      return dossiers.length;
    case "delayed":
      return dossiers.filter((d) => ["CRITICAL", "HIGH"].includes(d.urgency_level)).length;
    case "completed":
      return dossiers.filter((d) => getKanbanColumn(d.current_phase, d.procedure_type) === "Completed").length;
    default:
      return dossiers.filter((d) => getKanbanColumn(d.current_phase, d.procedure_type) !== "Completed").length;
  }
}

export function OrbitHome() {
  const router = useRouter();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    fetchDossiers().then(setDossiers).catch(() => {});
  }, []);

  const handleSelect = (folder: FolderDef) => {
    if (selected) return;
    setSelected(folder.id);
    setTimeout(() => router.push(folder.href), 350);
  };

  const critical = dossiers.filter((d) => d.urgency_level === "CRITICAL").length;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-br from-slate-50 via-white to-indigo-50/40">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="mb-12 text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold tracking-[0.2em] text-indigo-600 uppercase mb-3">
            Innovation4Albania · 2026
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
            PropertyFlow AI
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            Menaxhim inteligjent i dosjeve të pronës — privatizim EKB & shpronësim SHP
          </p>
          <div className="mt-6 inline-flex items-center gap-4 rounded-full border border-slate-200 bg-white px-5 py-2 shadow-sm text-sm">
            <span className="font-semibold text-slate-800">{dossiers.length} dosje</span>
            <span className="h-4 w-px bg-slate-200" />
            <span className="text-red-600 font-medium">{critical} kritike</span>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {FOLDER_DEFS.map((folder) => {
            const Icon = folder.icon;
            const count = folderCount(dossiers, folder.id);
            const isSelected = selected === folder.id;

            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => handleSelect(folder)}
                disabled={!!selected}
                className={cn(
                  "group relative flex flex-col rounded-2xl border-2 border-slate-200 bg-white p-6 text-left shadow-sm transition-all duration-300",
                  "hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2",
                  folder.accent,
                  isSelected && "scale-[0.98] ring-2 ring-indigo-400 opacity-90"
                )}
              >
                <div className={cn("mb-4 flex h-12 w-12 items-center justify-center rounded-xl", folder.iconBg)}>
                  <Icon className="h-6 w-6" />
                </div>
                <p className="text-base font-bold text-slate-900">{folder.label}</p>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed min-h-[2.5rem]">{folder.desc}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm font-bold text-indigo-600">{count} dosje</span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-10 text-center text-sm text-slate-500">
          Zgjidhni një sektor për të hapur panelin · Tërhiqni dosjet në kanban
        </p>
      </div>
    </div>
  );
}
