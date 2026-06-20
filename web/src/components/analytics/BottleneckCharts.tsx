"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { fetchAnalytics, type BottleneckAnalytics } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const URGENCY_COLORS: Record<string, string> = {
  CRITICAL: "#ef4444",
  HIGH: "#f59e0b",
  MEDIUM: "#eab308",
  LOW: "#64748b",
};

export function BottleneckCharts() {
  const [data, setData] = useState<BottleneckAnalytics | null>(null);

  useEffect(() => {
    fetchAnalytics().then(setData).catch(console.error);
  }, []);

  if (!data) {
    return <div className="text-slate-400">Duke ngarkuar analitikën...</div>;
  }

  const urgencyData = Object.entries(data.urgency_counts).map(([name, value]) => ({
    name,
    value,
  }));

  const stuckData = data.phase_stuck_ranking.slice(0, 6).map((d) => ({
    name: d.dossier_id.replace("DOS-2026-", ""),
    days: d.days_stuck,
    urgency: d.urgency_level,
  }));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Urgjenca e Dosjeve</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={urgencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: "#1e293b", border: "1px solid #475569" }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {urgencyData.map((entry) => (
                  <Cell key={entry.name} fill={URGENCY_COLORS[entry.name] || "#64748b"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ditët e Bllokimit (Top 6)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stuckData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={80}
                tick={{ fill: "#94a3b8", fontSize: 10 }}
              />
              <Tooltip
                contentStyle={{ background: "#1e293b", border: "1px solid #475569" }}
              />
              <Bar dataKey="days" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {data.appeal_deadlines.length > 0 && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base text-red-300">
              Afate Ankimi — {data.appeal_deadlines.length} dosje kritike
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {data.appeal_deadlines.map((d) => (
                <div
                  key={d.dossier_id}
                  className="flex items-center justify-between rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-100">{d.applicant}</p>
                    <p className="text-xs text-slate-400">{d.dossier_id}</p>
                  </div>
                  <span className="text-2xl font-bold text-red-400">
                    {d.appeal_days_remaining}d
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
