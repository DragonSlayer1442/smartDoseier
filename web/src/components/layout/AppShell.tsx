"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutGrid, Sparkles, BarChart3, FileSignature, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Paneli", icon: LayoutGrid },
  { href: "/contracts", label: "Kontrata", icon: FileSignature },
  { href: "/command", label: "AI Qendra", icon: Sparkles },
  { href: "/analytics", label: "Analitika", icon: BarChart3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname?.startsWith("/login");
  const fullBleed = pathname === "/" || isLogin;

  if (isLogin) {
    return (
      <div className="min-h-screen">
        <main>{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white text-xs">
              DI
            </div>
            <div>
              <p className="font-semibold text-slate-900 leading-tight text-sm">Dosja Inteligjente</p>
              <p className="text-[10px] text-slate-500">Portali Qeveritar</p>
            </div>
          </Link>
          <nav className="flex items-center gap-0.5">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname === href
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
            <Link
              href="/login"
              className="ml-1 flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">Hyr</span>
            </Link>
            <Link
              href="/dashboard"
              className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>
      <main className={cn(!fullBleed && "mx-auto max-w-[1400px] px-6 py-6")}>{children}</main>
    </div>
  );
}
