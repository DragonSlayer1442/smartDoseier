import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "PropertyFlow AI — Property Dossier Management",
  description: "AI-Powered Property Dossier Management for EKB & Expropriation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq">
      <body className={`${inter.className} min-h-screen`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
