"use client";

import { useState } from "react";
import { ShieldAlert, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auditValuation } from "@/lib/api";

interface LegalAuditorPanelProps {
  dossierId: string;
}

interface AuditResult {
  passed: boolean;
  flags: string[];
  expected_value_lek: number;
  reduction_percent?: number;
  tier_label?: string;
  message: string;
}

export function LegalAuditorPanel({ dossierId }: LegalAuditorPanelProps) {
  const [result, setResult] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function runAudit() {
    setLoading(true);
    try {
      const res = (await auditValuation(dossierId)) as AuditResult;
      setResult(res);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
        <div className="flex items-center gap-2 text-amber-300">
          <ShieldAlert className="h-5 w-5" />
          <h3 className="font-semibold">Auditori i Formulës Ligjore</h3>
        </div>
        <p className="mt-2 text-sm text-slate-400">
          Verifikon automatikisht rregullat VKM 179/2020: &lt;9,000 Lek → 100%, 9,000–14,000 → 50%, &gt;14,000 → 0%
        </p>
        <Button className="mt-4" onClick={runAudit} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ekzekuto Auditimin"}
        </Button>
      </div>

      {result && (
        <div
          className={`rounded-lg border p-4 ${
            result.passed
              ? "border-emerald-500/30 bg-emerald-500/5"
              : "border-red-500/30 bg-red-500/5"
          }`}
        >
          <div className="flex items-center gap-2">
            {result.passed ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-red-400" />
            )}
            <span className={`font-semibold ${result.passed ? "text-emerald-400" : "text-red-400"}`}>
              {result.passed ? "AUDITIMI KALOI" : "AUDITIMI DËSHTOI"}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-300">{result.message}</p>
          {result.tier_label && (
            <p className="mt-1 text-xs text-slate-500">{result.tier_label}</p>
          )}
          {result.flags.length > 0 && (
            <ul className="mt-3 space-y-1">
              {result.flags.map((flag) => (
                <li key={flag} className="text-sm text-red-300">
                  • {flag}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
