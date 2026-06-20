"use client";

import { useState } from "react";
import { Download, FileText, Loader2, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateDocument, downloadHtml } from "@/lib/api";

interface DocumentGeneratorProps {
  dossierId: string;
}

export function DocumentGenerator({ dossierId }: DocumentGeneratorProps) {
  const [letter, setLetter] = useState<{
    content: string;
    track_url: string;
    qr_code_base64: string;
    letter_type: string;
    html?: string;
    download_filename?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      const res = await generateDocument(dossierId);
      setLetter(res);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Button onClick={generate} disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        Gjenero Vendim / Njoftim VKM
      </Button>

      {letter && (
        <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-100">{letter.letter_type}</h3>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <QrCode className="h-4 w-4" />
              QR Verifikimi
            </div>
          </div>
          <pre className="mt-4 whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-300">
            {letter.content}
          </pre>
          <div className="mt-4 flex items-end justify-between border-t border-slate-700 pt-4 gap-4">
            <div>
              <p className="text-xs text-slate-500">{letter.track_url}</p>
              {letter.html && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => downloadHtml(letter.download_filename ?? "contract.html", letter.html!)}
                >
                  Download Contract (HTML/PDF)
                </Button>
              )}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/png;base64,${letter.qr_code_base64}`}
              alt="QR Code"
              className="h-20 w-20 rounded bg-white p-1"
            />
          </div>
        </div>
      )}
    </div>
  );
}
