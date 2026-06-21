"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginLayout } from "@/components/auth/LoginLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginCitizen } from "@/lib/api";

export default function CitizenLoginPage() {
  const router = useRouter();
  const [nid, setNid] = useState("J40115022K");
  const [password, setPassword] = useState("citizen123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await loginCitizen(nid.trim(), password);
      if (res.role !== "citizen") {
        setError("Ky llogari nuk është qytetar.");
        return;
      }
      localStorage.setItem("pf_auth", JSON.stringify({ role: "citizen", name: res.name, nid: nid.trim(), token: res.token }));
      if (res.dossier_id) {
        router.push(`/dossiers/${res.dossier_id}`);
      } else {
        router.push("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gabim hyrjeje");
    } finally {
      setLoading(false);
    }
  }

  return (
    <LoginLayout
      badge="Qytetar"
      title="Hyrje me NID"
      subtitle="Verifikim personal — pa OTP. Shikoni dosjen tuaj dhe ngarkoni dokumente."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Numri Personal (NID)
          </label>
          <Input
            value={nid}
            onChange={(e) => setNid(e.target.value.toUpperCase())}
            placeholder="J40115022K"
            className="h-11"
            autoComplete="username"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Fjalëkalimi
          </label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-11"
            autoComplete="current-password"
          />
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <Button type="submit" className="h-11 w-full text-base font-semibold" disabled={loading}>
          {loading ? "Duke u verifikuar…" : "Hyr në llogarinë tënde"}
        </Button>
        <p className="text-center text-xs text-slate-400">
          Demo: NID <span className="font-mono">J40115022K</span> · fjalëkalimi <span className="font-mono">citizen123</span>
        </p>
      </form>
    </LoginLayout>
  );
}
