import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchDossier } from "@/lib/api";
import { ProcessStepper } from "@/components/dossier/ProcessStepper";
import { AIChatPanel } from "@/components/ai/AIChatPanel";
import { DocumentDropzone } from "@/components/dossier/DocumentDropzone";
import { LegalAuditorPanel } from "@/components/dossier/LegalAuditorPanel";
import { DocumentGenerator } from "@/components/dossier/DocumentGenerator";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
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
        <Link href="/" className="text-slate-400 hover:text-slate-100">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold font-mono text-amber-400">{dossier.dossier_id}</h1>
          <p className="text-slate-400">{dossier.procedure_type}</p>
        </div>
        <Badge
          variant={dossier.urgency_level.toLowerCase() as "critical" | "high" | "medium" | "low"}
          className="ml-auto"
        >
          {dossier.urgency_level}
        </Badge>
      </div>

      <Card>
        <CardContent className="pt-6">
          <ProcessStepper
            procedureType={dossier.procedure_type}
            currentPhase={dossier.current_phase}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Përmbledhje</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="text-slate-500">Aplikanti</p>
              <p className="font-medium">{dossier.applicant.full_name}</p>
              <p className="text-slate-400">NID: {dossier.applicant.nid}</p>
            </div>
            <Separator />
            <div>
              <p className="text-slate-500">Prona</p>
              <p>{dossier.property.address}</p>
              <p className="text-slate-400">
                Vlera bazë: {dossier.property.base_value_lek.toLocaleString()} Lek
              </p>
            </div>
            <Separator />
            <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3">
              <p className="text-xs text-amber-400 font-medium">AI — Paralajmërim</p>
              <p className="mt-1 text-slate-300 text-xs">
                {dossier.ai_engine_metadata.process_bottleneck_warning}
              </p>
            </div>
            <div className="rounded-lg bg-slate-800 p-3">
              <p className="text-xs text-slate-500">Hapi tjetër</p>
              <p className="mt-1 text-slate-300 text-xs">
                {dossier.ai_engine_metadata.next_step_action}
              </p>
            </div>
          </CardContent>
        </Card>

        <AIChatPanel dossierId={dossier.dossier_id} />
      </div>

      <Tabs defaultValue="documents">
        <TabsList>
          <TabsTrigger value="documents">Dokumentet</TabsTrigger>
          <TabsTrigger value="audit">Auditimi</TabsTrigger>
          <TabsTrigger value="generate">Gjenerimi</TabsTrigger>
          <TabsTrigger value="history">Historiku</TabsTrigger>
        </TabsList>
        <TabsContent value="documents">
          <Card>
            <CardContent className="pt-6">
              <DocumentDropzone dossierId={dossier.dossier_id} />
              <div className="mt-6 space-y-2">
                {dossier.documents.map((doc) => (
                  <div
                    key={doc.document_name}
                    className="flex items-center justify-between rounded-lg border border-slate-700 px-4 py-2"
                  >
                    <span>{doc.document_name}</span>
                    <Badge variant={doc.status === "Verified" ? "default" : "high"}>
                      {doc.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="audit">
          <Card>
            <CardContent className="pt-6">
              <LegalAuditorPanel dossierId={dossier.dossier_id} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="generate">
          <Card>
            <CardContent className="pt-6">
              <DocumentGenerator dossierId={dossier.dossier_id} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="history">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {dossier.workflow_history.map((h) => (
                  <div
                    key={h.phase}
                    className="flex gap-4 rounded-lg border border-slate-700 px-4 py-3"
                  >
                    <span className="font-mono text-amber-400">F{h.phase}</span>
                    <div>
                      <p className="font-medium">{h.status}</p>
                      <p className="text-xs text-slate-500">{h.date}</p>
                      {h.notes && <p className="text-xs text-slate-400 mt-1">{h.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
