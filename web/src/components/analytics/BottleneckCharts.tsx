"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { fetchAnalytics, type BottleneckAnalytics } from "@/lib/api";
import { AlertTriangle, Clock, FolderOpen, TrendingUp } from "lucide-react";

const URGENCY_COLORS: Record<string, string> = {
  CRITICAL: "#dc2626",
  HIGH: "#ea580c",
  MEDIUM: "#ca8a04",
  LOW: "#64748b",
};

export function BottleneckCharts() {
  const [data, setData] = useState<BottleneckAnalytics | null>(null);

  useEffect(() => {
    fetchAnalytics().then(setData).catch(console.error);
    const t = setInterval(() => fetchAnalytics().then(setData).catch(() => {}), 30000);
    return () => clearInterval(t);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        Duke ngarkuar analitikën...
      </div>
    );
  }

  const urgencyData = Object.entries(data.urgency_counts).map(([name, value]) => ({
    name,
    value,
  }));

  const procedureData = Object.entries(data.procedure_counts).map(([name, value]) => ({
    name: name.includes("EKB") ? "EKB Privatizim" : "SHP Shpronësim",
    value,
    full: name,
  }));

  const stuckData = data.phase_stuck_ranking.slice(0, 6).map((d) => ({
    name: d.dossier_id.replace("DOS-2026-", ""),
    id: d.dossier_id,
    days: d.days_stuck,
    urgency: d.urgency_level,
  }));

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Dosje", value: data.total_dossiers, icon: FolderOpen, color: "text-indigo-600 bg-indigo-50" },
          { label: "Mesatarja e Bllokimit", value: `${data.average_days_stuck} ditë`, icon: Clock, color: "text-amber-600 bg-amber-50" },
          { label: "Kritike", value: data.critical_count, icon: AlertTriangle, color: "text-red-600 bg-red-50" },
          { label: "Urgjencë e Lartë", value: data.high_count, icon: TrendingUp, color: "text-orange-600 bg-orange-50" },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface flex items-center gap-4 p-5">
            <div className={`rounded-xl p-3 ${kpi.color}`}>
              <kpi.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="text-2xl font-bold text-slate-900">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Urgjenca e Dosjeve</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={urgencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {urgencyData.map((entry) => (
                  <Cell key={entry.name} fill={URGENCY_COLORS[entry.name] || "#64748b"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-surface p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Sipas Llojit të Procedurës</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={procedureData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, value }) => `${name}: ${value}`}
              >
                <Cell fill="#4f46e5" />
                <Cell fill="#d97706" />
              </Pie>
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card-surface p-6 lg:col-span-2">
          <h3 className="font-semibold text-slate-900 mb-4">Ditët e Bllokimit — Top 6</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stuckData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }}
                formatter={(v: number) => [`${v} ditë`, "Bllokim"]}
              />
              <Bar dataKey="days" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 flex flex-wrap gap-2">
            {stuckData.map((d) => (
              <Link
                key={d.id}
                href={`/dossiers/${d.id}`}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                {d.id} →
              </Link>
            ))}
          </div>
        </div>
      </div>

      {data.appeal_deadlines.length > 0 && (
        <div className="card-surface border-red-200 bg-red-50/50 p-6">
          <h3 className="font-semibold text-red-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Afate Ankimi — {data.appeal_deadlines.length} dosje
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.appeal_deadlines.map((d) => (
              <Link
                key={d.dossier_id}
                href={`/dossiers/${d.dossier_id}`}
                className="flex items-center justify-between rounded-xl border border-red-200 bg-white px-4 py-3 hover:shadow-md transition"
              >
                <div>
                  <p className="font-medium text-slate-900">{d.applicant}</p>
                  <p className="text-xs text-slate-500">{d.dossier_id}</p>
                </div>
                <span className="text-2xl font-bold text-red-600">{d.appeal_days_remaining}d</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
