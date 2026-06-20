import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchDossier } from "@/lib/api";
import { DossierDetailClient } from "@/components/dossier/DossierDetailClient";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DossierDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dossier = await fetchDossier(id).catch(() => null);
  if (!dossier) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-slate-400 hover:text-white">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold font-mono text-indigo-400">{dossier.dossier_id}</h1>
          <p className="text-slate-400 text-sm">{dossier.procedure_type}</p>
        </div>
      </div>
      <DossierDetailClient initialDossier={dossier} />
    </div>
  );
}
