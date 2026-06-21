"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginLayout } from "@/components/auth/LoginLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendAdminOtp, verifyAdminOtp } from "@/lib/api";

const DEMO_PHONE = "+355688446464";

export default function AdminLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState(DEMO_PHONE);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requestOtp() {
    setLoading(true);
    setError(null);
    setCode("");
    try {
      const res = await sendAdminOtp(phone.trim());
      setSessionId(res.session_id);
      setDemoCode(res.demo_code ?? null);
      setStep("code");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dështoi dërgimi OTP");
    } finally {
      setLoading(false);
    }
  }

  async function confirmOtp() {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await verifyAdminOtp(sessionId, code.trim());
      if (res.role !== "admin") {
        setError("Ky numër nuk është i autorizuar si administrator.");
        return;
      }
      localStorage.setItem(
        "pf_auth",
        JSON.stringify({ role: "admin", name: res.name, phone: res.phone ?? phone, token: res.token })
      );
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP i pasaktë");
    } finally {
      setLoading(false);
    }
  }

  return (
    <LoginLayout
      badge="Zyrtar"
      title="Verifikim 2FA"
      subtitle="OTP me SMS — shtresë sigurie për zyrtarët e qeverisë."
    >
      {step === "phone" ? (
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Telefoni institucional
            </label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+355691234567"
              className="h-11"
              type="tel"
            />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <Button type="button" className="h-11 w-full font-semibold" onClick={requestOtp} disabled={loading}>
            {loading ? "Duke dërguar…" : "Dërgo kodin OTP"}
          </Button>
          <p className="text-center text-xs text-slate-400">Demo admin: {DEMO_PHONE}</p>
        </div>
      ) : (
        <div className="space-y-5">
          {demoCode && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center">
              <p className="text-xs font-semibold text-amber-700">Simulim SMS</p>
              <p className="mt-1 font-mono text-2xl font-black tracking-[0.3em] text-slate-900">{demoCode}</p>
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Kodi 6-shifror
            </label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="h-14 text-center font-mono text-2xl tracking-[0.4em]"
              inputMode="numeric"
            />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <Button
            type="button"
            className="h-11 w-full font-semibold"
            onClick={confirmOtp}
            disabled={loading || code.length < 6}
          >
            {loading ? "Duke verifikuar…" : "Verifiko & Hyr"}
          </Button>
          <button
            type="button"
            className="w-full text-center text-sm font-medium text-indigo-600 hover:text-indigo-700"
            onClick={() => {
              setStep("phone");
              setSessionId(null);
              setCode("");
            }}
          >
            Dërgo kod të ri
          </button>
        </div>
      )}
    </LoginLayout>
  );
}
