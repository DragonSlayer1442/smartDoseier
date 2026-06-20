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
  href: string;
};

const FOLDER_DEFS: FolderDef[] = [
  {
    id: "expropriation",
    label: "Expropriation",
    desc: "SHP public interest cases",
    icon: Landmark,
    accent: "border-amber-200 bg-amber-50 hover:border-amber-300",
    href: "/dashboard?filter=SHP",
  },
  {
    id: "ekb",
    label: "EKB Privatization",
    desc: "Housing privatization",
    icon: Building2,
    accent: "border-indigo-200 bg-indigo-50 hover:border-indigo-300",
    href: "/dashboard?filter=EKB",
  },
  {
    id: "active",
    label: "Active Dossiers",
    desc: "All in-progress cases",
    icon: FolderOpen,
    accent: "border-blue-200 bg-blue-50 hover:border-blue-300",
    href: "/dashboard",
  },
  {
    id: "delayed",
    label: "Delayed Cases",
    desc: "Critical & high urgency",
    icon: Clock,
    accent: "border-red-200 bg-red-50 hover:border-red-300",
    href: "/dashboard?urgency=CRITICAL,HIGH",
  },
  {
    id: "completed",
    label: "Completed",
    desc: "Final registration phase",
    icon: CheckCircle2,
    accent: "border-emerald-200 bg-emerald-50 hover:border-emerald-300",
    href: "/dashboard?column=Completed",
  },
  {
    id: "ai",
    label: "AI Insights",
    desc: "Command center & chat",
    icon: Sparkles,
    accent: "border-violet-200 bg-violet-50 hover:border-violet-300",
    href: "/command",
  },
];

function folderCount(dossiers: Dossier[], folderId: string): number {
  switch (folderId) {
    case "expropriation":
      return dossiers.filter((d) => d.procedure_type.includes("Shpron")).length;
    case "ekb":
      return dossiers.filter((d) => d.procedure_type.includes("EKB")).length;
    case "delayed":
      return dossiers.filter((d) => ["CRITICAL", "HIGH"].includes(d.urgency_level)).length;
    case "completed":
      return dossiers.filter((d) => getKanbanColumn(d.current_phase, d.procedure_type) === "Completed").length;
    case "ai":
      return dossiers.length;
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
    setTimeout(() => router.push(folder.href), 500);
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-6 py-12 bg-gradient-to-b from-white to-slate-50">
      <div className="mb-10 text-center max-w-xl">
        <p className="text-xs font-semibold tracking-widest text-indigo-600 uppercase mb-2">
          Innovation4Albania · 2026
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
          PropertyFlow AI
        </h1>
        <p className="mt-3 text-slate-600">
          AI-powered property dossier management for civil servants
        </p>
      </div>

      <div className="relative w-full max-w-3xl h-[380px] md:h-[420px]">
        {FOLDER_DEFS.map((folder, i) => {
          const angle = (i / FOLDER_DEFS.length) * 2 * Math.PI - Math.PI / 2;
          const r = 150;
          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;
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
                "absolute z-10 w-[148px] rounded-xl border-2 p-4 text-left shadow-sm transition-all duration-500 cursor-pointer",
                "focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2",
                folder.accent,
                isSelected && "scale-110 ring-2 ring-indigo-400 shadow-lg z-20",
                !selected && "animate-float hover:scale-105 hover:shadow-md"
              )}
              style={{
                left: "50%",
                top: "50%",
                marginLeft: -74 + (isSelected ? 0 : x),
                marginTop: -60 + (isSelected ? 0 : y),
                animationDelay: `${i * 0.35}s`,
              }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-sm mb-2">
                <Icon className="h-5 w-5 text-slate-700" />
              </div>
              <p className="text-sm font-semibold text-slate-900 leading-tight">{folder.label}</p>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">{folder.desc}</p>
              <p className="text-xs font-bold text-indigo-600 mt-2">{count} dossiers</p>
            </button>
          );
        })}

        <div className="absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center shadow-sm pointer-events-none">
          <p className="text-xs text-slate-500">Select workspace</p>
          <p className="text-lg font-bold text-slate-800 mt-0.5">{dossiers.length} total</p>
        </div>
      </div>

      <p className="mt-8 text-sm text-slate-500">
        Tap any folder to open · Drag dossiers on the dashboard kanban
      </p>
    </div>
  );
}
