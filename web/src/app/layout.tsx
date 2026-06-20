import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Dosja Inteligjente — Smart Dossier",
  description: "Platformë me AI për menaxhimin e procedurave të pronës",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq">
      <body className={`${dmSans.className} min-h-screen`}>
        <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#0B1F3A]/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C4724A]/40 bg-[#C4724A]/10 font-black text-[#C4724A] text-sm tracking-wider rotate-[-3deg] group-hover:rotate-0 transition-transform">
                DI
              </div>
              <div>
                <p className="font-bold text-[#F7F3EB] leading-tight">Dosja Inteligjente</p>
                <p className="text-[10px] text-slate-500 tracking-widest uppercase">Innovation4Albania</p>
              </div>
            </Link>
            <nav className="flex items-center gap-1">
              {[
                { href: "/", label: "Dashboard" },
                { href: "/analytics", label: "Analitika" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-4 py-2 text-sm text-slate-400 hover:bg-slate-800/60 hover:text-[#F7F3EB] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
