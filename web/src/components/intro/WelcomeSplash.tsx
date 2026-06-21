"use client";

import { useEffect } from "react";
import { FolderIntroWeb } from "./FolderIntroWeb";

const SPLASH_MS = 2600;

export function WelcomeSplash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, SPLASH_MS);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white">
      <FolderIntroWeb />
      <p className="mt-10 text-xs font-semibold uppercase tracking-[0.35em] text-indigo-500">
        Dosja Inteligjente
      </p>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Mirë se vini</h1>
    </div>
  );
}

export const SPLASH_KEY = "pf_welcome_seen";
