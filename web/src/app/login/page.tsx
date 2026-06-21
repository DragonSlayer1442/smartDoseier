"use client";

import Link from "next/link";
import { ShieldCheck, User, LayoutDashboard, QrCode } from "lucide-react";

const cards = [
  {
    href: "/login/citizen",
    icon: User,
    title: "Qytetar",
    desc: "Hyrje me NID dhe fjalëkalim — pa OTP",
    iconBg: "bg-indigo-100 text-indigo-600",
  },
  {
    href: "/login/admin",
    icon: ShieldCheck,
    title: "Zyrtar Qeverie",
    desc: "Verifikim 2FA me SMS OTP",
    iconBg: "bg-rose-100 text-rose-600",
  },
  {
    href: "/dashboard",
    icon: LayoutDashboard,
    title: "Portal Demo",
    desc: "Vazhdo pa hyrje — për prezantim",
    iconBg: "bg-emerald-100 text-emerald-600",
  },
];

export default function LoginHubPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-600">Dosja Inteligjente</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Hyrje në sistem</h1>
        <p className="mt-3 text-sm text-slate-500">
          Zgjidhni rolin tuaj për të vazhduar.
        </p>

        <div className="mt-10 space-y-3">
          {cards.map(({ href, icon: Icon, title, desc, iconBg }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">{title}</h2>
                <p className="mt-1 text-sm text-slate-500">{desc}</p>
              </div>
            </Link>
          ))}
        </div>

        <Link
          href="/contracts"
          className="mt-8 flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
        >
          <QrCode className="h-4 w-4" />
          Shkarko dokumentin demo me QR
        </Link>
      </div>
    </div>
  );
}
