"use client";

import { cn, getPhases } from "@/lib/utils";
import { Check } from "lucide-react";

interface ProcessStepperProps {
  procedureType: string;
  currentPhase: number;
}

export function ProcessStepper({ procedureType, currentPhase }: ProcessStepperProps) {
  const phases = getPhases(procedureType);

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="flex min-w-max items-center gap-0">
        {phases.map((label, idx) => {
          const phaseNum = idx + 1;
          const isComplete = phaseNum < currentPhase;
          const isCurrent = phaseNum === currentPhase;
          const isPending = phaseNum > currentPhase;

          return (
            <div key={label} className="flex items-center">
              <div className="flex flex-col items-center px-2">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors",
                    isComplete && "border-emerald-500 bg-emerald-500/20 text-emerald-400",
                    isCurrent && "border-amber-400 bg-amber-400/20 text-amber-300 ring-2 ring-amber-400/30",
                    isPending && "border-slate-600 bg-slate-800 text-slate-500"
                  )}
                >
                  {isComplete ? <Check className="h-4 w-4" /> : phaseNum}
                </div>
                <span
                  className={cn(
                    "mt-1.5 max-w-[90px] text-center text-[10px] leading-tight",
                    isCurrent ? "font-semibold text-amber-300" : "text-slate-400"
                  )}
                >
                  {label}
                </span>
              </div>
              {idx < phases.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 w-8",
                    phaseNum < currentPhase ? "bg-emerald-500" : "bg-slate-700"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
