import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClientRoot } from "@/components/layout/ClientRoot";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Dosja Inteligjente — Menaxhimi i Dosjeve të Pronës",
  description: "Portali qeveritar për privatizimin EKB dhe shpronësimin SHP",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq">
      <body className={`${inter.className} min-h-screen`}>
        <ClientRoot>{children}</ClientRoot>
      </body>
    </html>
  );
}
