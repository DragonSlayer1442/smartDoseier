"use client";

import { useLayoutEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { WelcomeSplash, SPLASH_KEY } from "@/components/intro/WelcomeSplash";

export function ClientRoot({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [showSplash, setShowSplash] = useState(false);

  useLayoutEffect(() => {
    setShowSplash(!sessionStorage.getItem(SPLASH_KEY));
    setReady(true);
  }, []);

  const finishSplash = useCallback(() => {
    sessionStorage.setItem(SPLASH_KEY, "1");
    setShowSplash(false);
    router.replace("/dashboard");
  }, [router]);

  if (!ready) {
    return <div className="fixed inset-0 bg-white" aria-busy />;
  }

  return (
    <>
      <AppShell>{children}</AppShell>
      {showSplash && <WelcomeSplash onDone={finishSplash} />}
    </>
  );
}
