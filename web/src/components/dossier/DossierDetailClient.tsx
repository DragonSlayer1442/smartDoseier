"use client";

import { useState } from "react";
import { ProcessStepper } from "@/components/dossier/ProcessStepper";
import { AIChatPanel } from "@/components/ai/AIChatPanel";
import { DocumentDropzone } from "@/components/dossier/DocumentDropzone";
import { LegalAuditorPanel } from "@/components/dossier/LegalAuditorPanel";
import { DocumentGenerator } from "@/components/dossier/DocumentGenerator";
import {
  type Dossier,
  fetchSampleDocument,
  downloadHtml,
  approveDocument,
} from "@/lib/api";
import { cn, urgencyColor } from "@/lib/utils";
import { FileText, Download, QrCode, CheckCircle, Clock } from "lucide-react";

export function DossierDetailClient({ initialDossier }: { initialDossier: Dossier }) {
  const [dossier, setDossier] = useState(initialDossier);
  const [tab, setTab] = useState<"docs" | "audit" | "generate">("docs");

  const pending = dossier.documents.filter((d) => d.status === "PendingReview");
  const missing = dossier.documents.filter((d) => d.status === "Missing");

  const handleApprove = async (docName: string) => {
    const res = await approveDocument(dossier.dossier_id, docName);
    setDossier(res.dossier);
  };

  const handleSampleDownload = async () => {
    const sample = await fetchSampleDocument(dossier.dossier_id);
    downloadHtml(sample.download_filename, sample.html);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      {/* Left — dossier context */}
      <div className="space-y-4">
        <div className="card-surface p-5">
          <ProcessStepper procedureType={dossier.procedure_type} currentPhase={dossier.current_phase} />
        </div>

        <div className="card-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Dossier Information</h2>
            <span className={cn("rounded-lg border px-2 py-0.5 text-xs font-bold", urgencyColor(dossier.urgency_level))}>
              {dossier.urgency_level}
            </span>
          </div>
          <div className="grid gap-3 text-sm">
            <div>
              <p className="text-slate-500 text-xs">Owner</p>
              <p className="text-white font-medium">{dossier.applicant.full_name}</p>
              <p className="text-slate-400">NID: {dossier.applicant.nid}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs">Property</p>
              <p className="text-slate-200">{dossier.property.address}</p>
              <p className="text-slate-400">{dossier.property.base_value_lek.toLocaleString()} Lek</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs">Institution</p>
              <p className="text-slate-200">{dossier.property.current_owner_institutional}</p>
            </div>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-semibold text-white mb-3">Documents</h3>
          <div className="space-y-2">
            {dossier.documents.map((doc) => (
              <div
                key={doc.document_name}
                className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm"
              >
                <div className="flex items-center gap-2">
                  {doc.status === "Verified" ? (
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                  ) : doc.status === "PendingReview" ? (
                    <Clock className="h-4 w-4 text-amber-400" />
                  ) : (
                    <FileText className="h-4 w-4 text-red-400" />
                  )}
                  <span className="text-slate-200">{doc.document_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">{doc.status}</span>
                  {doc.status === "PendingReview" && (
                    <button
                      type="button"
                      onClick={() => handleApprove(doc.document_name)}
                      className="text-xs font-bold text-emerald-400 hover:underline"
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleSampleDownload}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 py-2 text-sm text-indigo-300 hover:bg-indigo-500/20"
          >
            <QrCode className="h-4 w-4" />
            Download Sample Doc + QR
          </button>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-semibold text-white mb-2">Timeline</h3>
          <div className="space-y-2">
            {dossier.workflow_history.map((h, i) => (
              <div key={i} className="flex gap-3 text-xs">
                <span className="font-mono text-indigo-400 shrink-0">F{h.phase}</span>
                <div>
                  <p className="text-slate-300">{h.status} · {h.date}</p>
                  {h.notes && <p className="text-slate-500">{h.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — AI co-pilot */}
      <div className="space-y-4 lg:sticky lg:top-24">
        <div className="card-surface p-4 space-y-3">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
            AI Co-Pilot
          </h2>
          <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-3 text-xs text-slate-300">
            <p className="font-medium text-indigo-300 mb-1">AI Summary</p>
            <p>{dossier.ai_engine_metadata.financial_audit_prediction}</p>
          </div>
          {missing.length > 0 && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs">
              <p className="font-medium text-red-400 mb-1">Missing Documents</p>
              {missing.map((d) => (
                <p key={d.document_name} className="text-slate-300">• {d.document_name}</p>
              ))}
            </div>
          )}
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-slate-300">
            <p className="font-medium text-amber-400 mb-1">Risk Alert</p>
            <p>{dossier.ai_engine_metadata.process_bottleneck_warning}</p>
          </div>
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-slate-300">
            <p className="font-medium text-emerald-400 mb-1">Recommended Next Step</p>
            <p>{dossier.ai_engine_metadata.next_step_action}</p>
          </div>
          <p className="text-xs text-slate-500">
            Legal: {dossier.ai_engine_metadata.legal_basis}
          </p>
        </div>

        <div className="flex gap-1 rounded-xl bg-white/5 p-1">
          {(["docs", "audit", "generate"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "flex-1 rounded-lg py-2 text-xs font-medium capitalize transition-colors",
                tab === t ? "bg-indigo-500/30 text-indigo-200" : "text-slate-400 hover:text-white"
              )}
            >
              {t === "docs" ? "Upload" : t === "audit" ? "Audit" : "Contract"}
            </button>
          ))}
        </div>

        {tab === "docs" && (
          <DocumentDropzone
            dossierId={dossier.dossier_id}
            onUpdated={setDossier}
          />
        )}
        {tab === "audit" && <LegalAuditorPanel dossierId={dossier.dossier_id} />}
        {tab === "generate" && <DocumentGenerator dossierId={dossier.dossier_id} />}

        <AIChatPanel dossierId={dossier.dossier_id} />
      </div>
    </div>
  );
}
