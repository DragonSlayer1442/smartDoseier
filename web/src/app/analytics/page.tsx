import { BottleneckCharts } from "@/components/analytics/BottleneckCharts";

export const dynamic = "force-dynamic";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analitika & Afatet</h1>
        <p className="text-slate-600">
          Bllokimet institucionale dhe afatet ligjore të ankimimit
        </p>
      </div>
      <BottleneckCharts />
    </div>
  );
}
