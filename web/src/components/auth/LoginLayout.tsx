"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function LoginLayout({
  title,
  subtitle,
  badge,
  children,
  backHref = "/login",
}: {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
  backHref?: string;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
        <Link
          href={backHref}
          className="mb-8 flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kthehu
        </Link>

        {badge && (
          <span className="mb-3 inline-block w-fit rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
            {badge}
          </span>
        )}
        <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">{subtitle}</p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">{children}</div>
      </div>
    </div>
  );
}
