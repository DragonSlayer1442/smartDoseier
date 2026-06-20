"use client";

import { useEffect, useState } from "react";
import { AIChatPanel } from "@/components/ai/AIChatPanel";
import { fetchDossiers, type Dossier } from "@/lib/api";
import {
  FileSearch,
  Sparkles,
  AlertTriangle,
  Scale,
  ArrowRight,
  Brain,
} from "lucide-react";

const MODULES = [
  {
    id: "extract",
    title: "AI Document Extraction",
    desc: "Upload scans — Gemini Vision extracts fields automatically",
    icon: FileSearch,
    prompt: "Cilat dosje kanë dokumente të munguara?",
  },
  {
    id: "summary",
    title: "AI Summary Generator",
    desc: "Instant dossier summaries for civil servants",
    icon: Sparkles,
    prompt: "Jep një përmbledhje të të gjitha dosjeve kritike.",
  },
  {
    id: "next",
    title: "Next-Step Recommendation",
    desc: "AI suggests the optimal next action per dossier",
    icon: ArrowRight,
    prompt: "Cili është hapi tjetër për DOS-2026-EKB-001?",
  },
  {
    id: "delay",
    title: "Critical Delay Detection",
    desc: "Identify bottlenecks and stuck phases",
    icon: AlertTriangle,
    prompt: "Cilat dosje kanë bllokim më të madh dhe pse?",
  },
  {
    id: "legal",
    title: "Legal Knowledge Assistant",
    desc: "VKM 179/2020, EKB rules, SHP procedures",
    icon: Scale,
    prompt: "Shpjego rregullat e VKM 179/2020 për nivelin e të ardhurave.",
  },
];

export function AICommandCenter() {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [selectedDossier, setSelectedDossier] = useState<string>("");
  const [activePrompt, setActivePrompt] = useState<string>("");

  useEffect(() => {
    fetchDossiers().then(setDossiers).catch(() => {});
  }, []);

  const critical = dossiers.filter((d) => d.urgency_level === "CRITICAL").length;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30">
          <Brain className="h-7 w-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">AI Command Center</h1>
          <p className="text-slate-400">
            Smart co-pilot · {dossiers.length} dossiers · {critical} critical
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setActivePrompt(mod.prompt)}
              className="card-surface card-surface-hover p-5 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 mb-3">
                <Icon className="h-5 w-5 text-indigo-400" />
              </div>
              <h3 className="font-semibold text-white">{mod.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{mod.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AIChatPanel
            dossierId={selectedDossier || undefined}
            initialPrompt={activePrompt}
            key={`${selectedDossier}-${activePrompt}`}
          />
        </div>
        <div className="card-surface p-5 space-y-4">
          <h3 className="font-semibold text-white">Dossier Context</h3>
          <select
            value={selectedDossier}
            onChange={(e) => setSelectedDossier(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
          >
            <option value="">All dossiers (global)</option>
            {dossiers.map((d) => (
              <option key={d.dossier_id} value={d.dossier_id}>
                {d.dossier_id} — {d.applicant.full_name}
              </option>
            ))}
          </select>
          {selectedDossier && (
            <div className="text-xs text-slate-400 space-y-2">
              {(() => {
                const d = dossiers.find((x) => x.dossier_id === selectedDossier);
                if (!d) return null;
                return (
                  <>
                    <p><span className="text-slate-500">Phase:</span> {d.phase_name}</p>
                    <p><span className="text-slate-500">Urgency:</span> {d.urgency_level}</p>
                    <p className="text-amber-400/80">{d.ai_engine_metadata.process_bottleneck_warning}</p>
                    <p>{d.ai_engine_metadata.next_step_action}</p>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
