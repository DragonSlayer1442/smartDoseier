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
  sendDossierWhatsApp,
  documentFileUrl,
} from "@/lib/api";
import { cn, urgencyColor } from "@/lib/utils";
import { FileText, Download, QrCode, CheckCircle, Clock, MessageCircle, ExternalLink } from "lucide-react";

export function DossierDetailClient({ initialDossier }: { initialDossier: Dossier }) {
  const [dossier, setDossier] = useState(initialDossier);
  const [tab, setTab] = useState<"docs" | "audit" | "generate">("docs");
  const [waSending, setWaSending] = useState(false);
  const [waMsg, setWaMsg] = useState<string | null>(null);

  const pending = dossier.documents.filter((d) => d.status === "PendingReview");
  const missing = dossier.documents.filter((d) => d.status === "Missing");
  const withUpload = dossier.documents.filter((d) => d.upload_file);

  const handleApprove = async (docName: string) => {
    const res = await approveDocument(dossier.dossier_id, docName);
    setDossier(res.dossier);
  };

  const handleSampleDownload = async () => {
    const sample = await fetchSampleDocument(dossier.dossier_id);
    downloadHtml(sample.download_filename, sample.html);
  };

  const handleWhatsApp = async () => {
    setWaSending(true);
    setWaMsg(null);
    try {
      const res = await sendDossierWhatsApp(dossier.dossier_id);
      const mode = res.whatsapp?.mode;
      setWaMsg(
        mode === "twilio_whatsapp"
          ? `Statusi u dërgua me WhatsApp te ${res.phone}`
          : mode === "twilio_sms_fallback"
            ? `WhatsApp jo aktiv — u dërgua me SMS te ${res.phone}`
            : `Njoftim u dërgua te ${res.phone}`
      );
    } catch (e) {
      setWaMsg(e instanceof Error ? e.message : "Dështoi dërgimi");
    } finally {
      setWaSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <div className="space-y-4">
        <div className="card-surface p-5">
          <ProcessStepper procedureType={dossier.procedure_type} currentPhase={dossier.current_phase} />
        </div>

        <div className="card-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900">Dossier Information</h2>
            <span className={cn("rounded-lg border px-2 py-0.5 text-xs font-bold", urgencyColor(dossier.urgency_level))}>
              {dossier.urgency_level}
            </span>
          </div>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-slate-500 text-xs uppercase tracking-wide">Aplikanti</p>
              <p className="text-slate-900 font-medium">{dossier.applicant.full_name}</p>
              <p className="text-slate-500 font-mono text-xs">NID: {dossier.applicant.nid}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs uppercase tracking-wide">Prona</p>
              <p className="text-slate-700">{dossier.property.address}</p>
              <p className="text-slate-500">{dossier.property.base_value_lek.toLocaleString()} Lek</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-slate-500 text-xs uppercase tracking-wide">Institucioni</p>
              <p className="text-slate-700">{dossier.property.current_owner_institutional}</p>
            </div>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Dokumentet</h3>
            <span className="text-xs text-slate-500">{withUpload.length} me skedar</span>
          </div>
          <div className="space-y-3">
            {dossier.documents.map((doc) => {
              const fileUrl = doc.upload_file
                ? documentFileUrl(dossier.dossier_id, doc.document_name)
                : null;
              const hasFile = Boolean(doc.upload_file);

              return (
                <div
                  key={doc.document_name}
                  className="rounded-xl border border-slate-100 bg-slate-50 overflow-hidden"
                >
                  <div className="flex items-center justify-between px-3 py-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      {doc.status === "Verified" ? (
                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : doc.status === "PendingReview" ? (
                        <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                      ) : (
                        <FileText className="h-4 w-4 text-red-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <span className="text-slate-800 font-medium block truncate">{doc.document_name}</span>
                        <span className="text-xs text-slate-500">{doc.status}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {doc.status === "PendingReview" && (
                        <button
                          type="button"
                          onClick={() => handleApprove(doc.document_name)}
                          className="text-xs font-bold text-emerald-600 hover:underline"
                        >
                          Mirato
                        </button>
                      )}
                    </div>
                  </div>

                  {hasFile && fileUrl && (
                    <div className="border-t border-slate-100 bg-white p-3">
                      <p className="text-xs font-medium text-slate-500 mb-2">
                        Skedar i ngarkuar {doc.uploaded_by === "citizen" ? "(qytetari)" : ""}
                      </p>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-lg border border-slate-200 overflow-hidden bg-slate-100 hover:ring-2 hover:ring-indigo-200 transition-shadow"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={fileUrl}
                          alt={doc.document_name}
                          className="w-full max-h-72 object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                      </a>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> Hap imazhin e plotë
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleSampleDownload}
              className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <QrCode className="h-4 w-4" />
              Shkarko dosjen + QR
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              disabled={waSending}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] py-2.5 text-sm font-semibold text-white hover:bg-[#1fb855] disabled:opacity-60"
            >
              <MessageCircle className="h-4 w-4" />
              {waSending ? "Duke dërguar..." : "Dërgo statusin (WhatsApp)"}
            </button>
          </div>
          {waMsg && <p className="mt-2 text-xs text-slate-600">{waMsg}</p>}
        </div>

        <div className="card-surface p-5">
          <h3 className="font-semibold text-slate-900 mb-2">Timeline</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {dossier.workflow_history.map((h, i) => (
              <div key={i} className="flex gap-3 text-xs border-l-2 border-indigo-100 pl-3">
                <span className="font-mono text-indigo-600 shrink-0">F{h.phase}</span>
                <div>
                  <p className="text-slate-700">{h.status} · {h.date}</p>
                  {h.notes && <p className="text-slate-500">{h.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:sticky lg:top-24">
        <div className="card-surface p-4 space-y-3">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            AI Co-Pilot
          </h2>
          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 text-xs text-slate-700">
            <p className="font-medium text-indigo-700 mb-1">AI Summary</p>
            <p>{dossier.ai_engine_metadata.financial_audit_prediction}</p>
          </div>
          {missing.length > 0 && (
            <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-xs">
              <p className="font-medium text-red-700 mb-1">Dokumente që mungojnë</p>
              {missing.map((d) => (
                <p key={d.document_name} className="text-slate-700">• {d.document_name}</p>
              ))}
            </div>
          )}
          {pending.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs">
              <p className="font-medium text-amber-700 mb-1">Në pritje të miratimit</p>
              {pending.map((d) => (
                <p key={d.document_name} className="text-slate-700">• {d.document_name}</p>
              ))}
            </div>
          )}
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-slate-700">
            <p className="font-medium text-amber-700 mb-1">Risk Alert</p>
            <p>{dossier.ai_engine_metadata.process_bottleneck_warning}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-xs text-slate-700">
            <p className="font-medium text-emerald-700 mb-1">Recommended Next Step</p>
            <p>{dossier.ai_engine_metadata.next_step_action}</p>
          </div>
        </div>

        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {(["docs", "audit", "generate"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "flex-1 rounded-lg py-2 text-xs font-medium capitalize transition-colors",
                tab === t ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
              )}
            >
              {t === "docs" ? "Upload" : t === "audit" ? "Audit" : "Contract"}
            </button>
          ))}
        </div>

        {tab === "docs" && (
          <DocumentDropzone
            dossierId={dossier.dossier_id}
            documentName={
              missing[0]?.document_name ??
              pending[0]?.document_name ??
              "Çertifikatë Familjare"
            }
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
