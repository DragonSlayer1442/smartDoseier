import { Suspense } from "react";
import { KanbanDashboard } from "@/components/dashboard/KanbanDashboard";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-500">Loading dashboard...</div>}>
      <KanbanDashboard />
    </Suspense>
  );
}
