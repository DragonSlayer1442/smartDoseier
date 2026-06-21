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
      <Button onClick={generate} disabled={loading} className="w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
        Gjenero dosjen zyrtare (Vendim / VKM)
      </Button>

      {letter && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 text-sm">{letter.letter_type}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium">
              <QrCode className="h-4 w-4" />
              QR: {letter.track_url}
            </span>
          </div>
          <div className="p-4 flex flex-col sm:flex-row gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/png;base64,${letter.qr_code_base64}`}
              alt="QR Code"
              className="h-28 w-28 rounded-lg border border-slate-200 bg-white p-2 shrink-0 mx-auto sm:mx-0"
            />
            <div className="flex-1 text-xs text-slate-600 leading-relaxed">
              <p>Dokument me layout zyrtar A4. Shkarkoni HTML dhe printoni (Ctrl+P → Save as PDF).</p>
              <p className="mt-2 font-mono text-indigo-700">{letter.track_url}</p>
              {letter.html && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() =>
                    downloadHtml(letter.download_filename ?? "dosje_zyrtare.html", letter.html!)
                  }
                >
                  <Download className="h-4 w-4 mr-1" />
                  Shkarko dosjen zyrtare
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
