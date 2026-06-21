"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { fetchDossier, type Dossier } from "@/lib/api";
import { DossierDetailClient } from "@/components/dossier/DossierDetailClient";

export default function DossierDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(false);
    fetchDossier(id)
      .then(setDossier)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Duke ngarkuar dosjen…</span>
      </div>
    );
  }

  if (error || !dossier) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-slate-600">Dosja nuk u gjet.</p>
        <Link href="/dashboard" className="text-indigo-600 hover:underline">
          Kthehu te paneli
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-slate-400 hover:text-slate-700">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-mono text-xl font-bold text-indigo-600">{dossier.dossier_id}</h1>
          <p className="text-sm text-slate-500">{dossier.procedure_type}</p>
        </div>
      </div>
      <DossierDetailClient initialDossier={dossier} />
    </div>
  );
}
