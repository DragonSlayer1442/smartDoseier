"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  fetchDossiers,
  fetchNotifications,
  patchDossier,
  approveDocument,
  sendDossierWhatsApp,
  type Dossier,
  type Notification,
} from "@/lib/api";
import {
  KANBAN_COLUMNS,
  getKanbanColumn,
  phaseForColumn,
  phaseNameFor,
  columnLabel,
  type KanbanColumn,
} from "@/lib/kanban";
import { cn, urgencyColor } from "@/lib/utils";
import { Bell, GripVertical, RefreshCw, Search, MessageCircle } from "lucide-react";

export function KanbanDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filterProc = searchParams.get("filter");
  const filterUrgency = searchParams.get("urgency")?.split(",") ?? [];
  const filterColumn = searchParams.get("column") as KanbanColumn | null;

  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragId, setDragId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, n] = await Promise.all([fetchDossiers(), fetchNotifications(true)]);
      setDossiers(d);
      setNotifications(n);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  const filtered = useMemo(() => {
    let list = dossiers;
    if (filterProc === "EKB") list = list.filter((d) => d.procedure_type.includes("EKB"));
    if (filterProc === "SHP") list = list.filter((d) => d.procedure_type.includes("Shpron"));
    if (filterUrgency.length)
      list = list.filter((d) => filterUrgency.includes(d.urgency_level));
    if (filterColumn)
      list = list.filter(
        (d) => getKanbanColumn(d.current_phase, d.procedure_type) === filterColumn
      );
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (d) =>
          d.dossier_id.toLowerCase().includes(q) ||
          d.applicant.full_name.toLowerCase().includes(q)
      );
    }
    return list;
  }, [dossiers, filterProc, filterUrgency, filterColumn, search]);

  const onDrop = async (column: KanbanColumn, dossierId: string) => {
    const d = dossiers.find((x) => x.dossier_id === dossierId);
    if (!d) return;
    const phase = phaseForColumn(column, d.procedure_type);
    const phaseName = phaseNameFor(d.procedure_type, phase);
    const updated = await patchDossier(dossierId, {
      current_phase: phase,
      phase_name: phaseName,
    });
    setDossiers((prev) => prev.map((x) => (x.dossier_id === dossierId ? updated : x)));
  };

  const handleApprove = async (dossierId: string, docName: string) => {
    const result = await approveDocument(dossierId, docName);
    setDossiers((prev) => prev.map((x) => (x.dossier_id === dossierId ? result.dossier : x)));
    load();
  };

  const handleWhatsApp = async (dossierId: string) => {
    try {
      await sendDossierWhatsApp(dossierId);
    } catch {
      /* toast optional */
    }
  };

  const active = dossiers.filter(
    (d) => getKanbanColumn(d.current_phase, d.procedure_type) !== "Completed"
  ).length;
  const delayed = dossiers.filter((d) => d.days_stuck > 14).length;
  const completed = dossiers.filter(
    (d) => getKanbanColumn(d.current_phase, d.procedure_type) === "Completed"
  ).length;
  const deadlines = dossiers.filter(
    (d) => d.appeal_days_remaining !== null && d.appeal_days_remaining < 10
  ).length;

  const filterLabel =
    filterProc === "EKB"
      ? "EKB Privatization"
      : filterProc === "SHP"
        ? "Expropriation (SHP)"
        : filterColumn
          ? filterColumn
          : filterUrgency.length
            ? "Delayed / Urgent"
            : "All dossiers";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Paneli Operativ</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Duke shfaqur: <span className="font-medium text-slate-700">{filterLabel}</span>
            {" · "}
            {loading && dossiers.length === 0
              ? "Duke ngarkuar…"
              : `${filtered.length} dosje`}
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kërko ID ose emër..."
              className="rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <button
            type="button"
            onClick={load}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { label: "Të gjitha", href: "/dashboard" },
          { label: "EKB", href: "/dashboard?filter=EKB" },
          { label: "SHP", href: "/dashboard?filter=SHP" },
          { label: "Urgent", href: "/dashboard?urgency=CRITICAL,HIGH" },
          { label: "Completed", href: "/dashboard?column=Completed" },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => router.push(tab.href)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium border transition-colors",
              (tab.href === "/dashboard" && !filterProc && !filterColumn && !filterUrgency.length) ||
                (tab.href.includes(filterProc ?? "") && filterProc) ||
                (tab.label === "Urgent" && filterUrgency.length) ||
                (tab.label === "Completed" && filterColumn === "Completed")
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active", value: active, cls: "text-indigo-600" },
          { label: "Delayed (14d+)", value: delayed, cls: "text-amber-600" },
          { label: "Completed", value: completed, cls: "text-emerald-600" },
          { label: "Deadlines", value: deadlines, cls: "text-red-600" },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-4">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{kpi.label}</p>
            <p className={cn("mt-1 text-3xl font-bold", kpi.cls)}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {notifications.length > 0 && (
        <div className="card-surface border-amber-200 bg-amber-50/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="h-4 w-4 text-amber-600" />
            <h3 className="font-semibold text-slate-900 text-sm">Notifications</h3>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 4).map((n) => (
              <Link
                key={n.id}
                href={`/dossiers/${n.dossier_id}`}
                className="flex items-center justify-between rounded-lg bg-white border border-amber-100 px-3 py-2 text-sm hover:border-amber-200"
              >
                <div>
                  <p className="font-medium text-slate-800">{n.title}</p>
                  <p className="text-xs text-slate-500">{n.message}</p>
                </div>
                <span className="text-xs text-indigo-600 font-medium shrink-0 ml-2">Open →</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 overflow-x-auto pb-2">
        {KANBAN_COLUMNS.map((col) => {
          const cards = filtered.filter(
            (d) => getKanbanColumn(d.current_phase, d.procedure_type) === col
          );
          return (
            <div
              key={col}
              className="min-w-[240px] w-[240px] shrink-0"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragId && onDrop(col, dragId)}
            >
              <div className="mb-2 px-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-700">{col}</h3>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                    {cards.length}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">{columnLabel(col).split("·")[1]?.trim()}</p>
              </div>
              <div className="space-y-2 min-h-[280px] rounded-xl border border-dashed border-slate-200 bg-slate-100/50 p-2">
                {cards.map((d) => {
                  const pending = d.documents.filter((doc) => doc.status === "PendingReview");
                  return (
                    <div
                      key={d.dossier_id}
                      draggable
                      onDragStart={() => setDragId(d.dossier_id)}
                      onDragEnd={() => setDragId(null)}
                      className="card-surface card-surface-hover cursor-grab p-3 active:cursor-grabbing"
                    >
                      <div className="flex gap-2">
                        <GripVertical className="h-4 w-4 text-slate-300 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/dossiers/${d.dossier_id}`}
                            className="font-mono text-[11px] text-indigo-600 hover:underline font-semibold"
                          >
                            {d.dossier_id}
                          </Link>
                          <p className="font-medium text-slate-900 text-sm mt-0.5 truncate">
                            {d.applicant.full_name}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                            F{d.current_phase}: {d.phase_name}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1 items-center">
                            <span
                              className={cn(
                                "rounded border px-1.5 py-0.5 text-[10px] font-bold",
                                urgencyColor(d.urgency_level)
                              )}
                            >
                              {d.urgency_level}
                            </span>
                            <span className="text-[10px] text-slate-400">{d.days_stuck}d</span>
                          </div>
                          {pending.map((doc) => (
                            <button
                              key={doc.document_name}
                              type="button"
                              onClick={() => handleApprove(d.dossier_id, doc.document_name)}
                              className="mt-2 w-full rounded-md bg-emerald-600 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-700"
                            >
                              Approve {doc.document_name}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => handleWhatsApp(d.dossier_id)}
                            className="mt-2 w-full flex items-center justify-center gap-1 rounded-md bg-[#25D366] py-1.5 text-[10px] font-bold text-white hover:bg-[#1fb855]"
                          >
                            <MessageCircle className="h-3 w-3" />
                            WhatsApp status
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {cards.length === 0 && (
                  <p className="text-center text-xs text-slate-400 py-8">Drop dossiers here</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
