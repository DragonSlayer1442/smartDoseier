import Link from "next/link";
import { fetchDossiers } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BottleneckCharts } from "@/components/analytics/BottleneckCharts";
import { AlertTriangle, FileStack, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const dossiers = await fetchDossiers().catch(() => []);
  const critical = dossiers.filter((d) => d.urgency_level === "CRITICAL").length;
  const high = dossiers.filter((d) => d.urgency_level === "HIGH").length;
  const avgStuck =
    dossiers.length > 0
      ? Math.round(dossiers.reduce((s, d) => s + d.days_stuck, 0) / dossiers.length)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Paneli Administrativ</h1>
        <p className="text-slate-400">Menaxhimi i dosjeve të pronës — EKB & Shpronësimi</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Dosje Totale</CardTitle>
            <FileStack className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{dossiers.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Kritike / Të Larta</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-400" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-400">
              {critical} <span className="text-lg text-amber-400">/ {high}</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Mesatarja Bllokimit</CardTitle>
            <Clock className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{avgStuck} <span className="text-lg text-slate-400">ditë</span></p>
          </CardContent>
        </Card>
      </div>

      <BottleneckCharts />

      <Card>
        <CardHeader>
          <CardTitle>Të Gjitha Dosjet</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-left text-slate-400">
                  <th className="pb-3 pr-4">ID</th>
                  <th className="pb-3 pr-4">Aplikant</th>
                  <th className="pb-3 pr-4">Procedura</th>
                  <th className="pb-3 pr-4">Faza</th>
                  <th className="pb-3 pr-4">Bllokim</th>
                  <th className="pb-3">Urgjenca</th>
                </tr>
              </thead>
              <tbody>
                {dossiers.map((d) => (
                  <tr key={d.dossier_id} className="border-b border-slate-800 hover:bg-slate-800/30">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/dossiers/${d.dossier_id}`}
                        className="font-mono text-amber-400 hover:underline"
                      >
                        {d.dossier_id}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">{d.applicant.full_name}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">
                      {d.procedure_type.includes("EKB") ? "EKB" : "SHP"}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-slate-300">{d.current_phase}.</span>{" "}
                      <span className="text-slate-500 text-xs">{d.phase_name}</span>
                    </td>
                    <td className="py-3 pr-4">{d.days_stuck} ditë</td>
                    <td className="py-3">
                      <Badge
                        variant={
                          d.urgency_level.toLowerCase() as "critical" | "high" | "medium" | "low"
                        }
                      >
                        {d.urgency_level}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
