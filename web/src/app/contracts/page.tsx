"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Landmark, FileDown, ArrowRight, QrCode } from "lucide-react";
import {
  fetchDossiers,
  generateDocument,
  downloadHtml,
  fetchDemoQrTestDocument,
  type Dossier,
} from "@/lib/api";

export default function ContractsPage() {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [generating, setGenerating] = useState<string | null>(null);

  useEffect(() => {
    fetchDossiers().then(setDossiers).catch(() => {});
  }, []);

  const ekb = dossiers.filter((d) => d.procedure_type.includes("EKB"));
  const shp = dossiers.filter((d) => d.procedure_type.includes("Shpron"));

  async function handleGenerate(id: string) {
    setGenerating(id);
    try {
      const doc = await generateDocument(id);
      downloadHtml(doc.download_filename ?? `${id}_dosje_zyrtare.html`, doc.html ?? doc.content);
    } finally {
      setGenerating(null);
    }
  }

  async function handleDemoQrDownload() {
    setGenerating("demo");
    try {
      const doc = await fetchDemoQrTestDocument();
      downloadHtml(doc.download_filename, doc.html);
    } finally {
      setGenerating(null);
    }
  }

  function Section({
    title,
    subtitle,
    icon: Icon,
    items,
    accent,
  }: {
    title: string;
    subtitle: string;
    icon: typeof Building2;
    items: Dossier[];
    accent: string;
  }) {
    return (
      <section className="card-surface overflow-hidden">
        <div className={`border-b px-6 py-5 ${accent}`}>
          <div className="flex items-center gap-3">
            <Icon className="h-6 w-6" />
            <div>
              <h2 className="text-lg font-bold">{title}</h2>
              <p className="text-sm opacity-80">{subtitle}</p>
            </div>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {items.map((d) => {
            const missing = d.documents.filter((doc) => doc.status === "Missing").length;
            const pending = d.documents.filter((doc) => doc.status === "PendingReview").length;
            return (
              <div key={d.dossier_id} className="flex flex-wrap items-center gap-4 px-6 py-4 hover:bg-slate-50/80">
                <div className="min-w-[180px] flex-1">
                  <p className="font-semibold text-slate-900">{d.applicant.full_name}</p>
                  <p className="text-xs font-mono text-slate-500">{d.dossier_id}</p>
                  <p className="text-sm text-slate-600 mt-1">{d.phase_name}</p>
                </div>
                <div className="flex gap-2 text-xs">
                  {missing > 0 && (
                    <span className="rounded-full bg-red-100 px-2 py-1 font-medium text-red-700">
                      {missing} mungon
                    </span>
                  )}
                  {pending > 0 && (
                    <span className="rounded-full bg-amber-100 px-2 py-1 font-medium text-amber-700">
                      {pending} në pritje
                    </span>
                  )}
                  {missing === 0 && pending === 0 && (
                    <span className="rounded-full bg-emerald-100 px-2 py-1 font-medium text-emerald-700">
                      Gati për kontratë
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleGenerate(d.dossier_id)}
                    disabled={generating === d.dossier_id || missing > 0}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                  >
                    <FileDown className="h-4 w-4" />
                    {generating === d.dossier_id ? "..." : "Shkarko dosjen"}
                  </button>
                  <Link
                    href={`/dossiers/${d.dossier_id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
                  >
                    Hap <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Kontrata & Dosje Zyrtare</h1>
          <p className="mt-2 text-slate-600 max-w-xl">
            Dokumente zyrtare me layout administrativ, QR për gjurmim, dhe shkarkim për printim (Ctrl+P → PDF).
          </p>
        </div>
        <button
          type="button"
          onClick={handleDemoQrDownload}
          disabled={generating === "demo"}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50 shrink-0"
        >
          <QrCode className="h-5 w-5" />
          {generating === "demo" ? "Duke gjeneruar..." : "Shkarko dosjen test QR (EKB-001)"}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <strong className="text-slate-800">Test QR:</strong> Shkarkoni dosjen test, printoni ose hapni në ekran,
        pastaj skanoni QR me telefonin (admin ose qytetar) — hapet dosja <code className="font-mono text-indigo-700">DOS-2026-EKB-001</code>.
      </div>

      <Section
        title="Privatizimi EKB — Qytetari blen banesën"
        subtitle="Vendim privatizimi · reduktim çmimi sipas të ardhurave · VKM 179/2020"
        icon={Building2}
        items={ekb}
        accent="bg-indigo-50 text-indigo-900 border-indigo-100"
      />

      <Section
        title="Shpronësimi SHP — Shteti merr pronën"
        subtitle="Njoftim VKM · kompensim · afat ankimimi 30 ditë"
        icon={Landmark}
        items={shp}
        accent="bg-amber-50 text-amber-900 border-amber-100"
      />
    </div>
  );
}
