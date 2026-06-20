"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileImage, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { extractDocument, type Dossier } from "@/lib/api";

interface DocumentDropzoneProps {
  dossierId: string;
  documentName?: string;
  onExtracted?: () => void;
  onUpdated?: (dossier: Dossier) => void;
}

export function DocumentDropzone({ dossierId, documentName = "Çertifikatë Familjare", onExtracted, onUpdated }: DocumentDropzoneProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (files: File[]) => {
      if (!files[0]) return;
      setLoading(true);
      setError(null);
      try {
        const res = await extractDocument(dossierId, files[0], documentName);
        setResult(res.extracted_meta);
        onUpdated?.(res.dossier);
        onExtracted?.();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Extraction failed");
      } finally {
        setLoading(false);
      }
    },
    [dossierId, documentName, onExtracted, onUpdated]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxFiles: 1,
    disabled: loading,
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors ${
          isDragActive
            ? "border-amber-400 bg-amber-400/5"
            : "border-slate-600 bg-slate-900/50 hover:border-slate-500"
        }`}
      >
        <input {...getInputProps()} />
        {loading ? (
          <Loader2 className="h-10 w-10 animate-spin text-amber-400" />
        ) : (
          <Upload className="h-10 w-10 text-slate-400" />
        )}
        <p className="mt-3 text-sm font-medium text-slate-200">
          {isDragActive ? "Lëshoni dokumentin këtu..." : "Ngarkoni skanimin e dokumentit"}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Çertifikatë Pronësie, Familjare, VKM — AI nxjerr fushat automatikisht
        </p>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {result && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-emerald-400">
            <FileImage className="h-4 w-4" />
            <span className="text-sm font-medium">Të dhëna të nxjerra nga AI</span>
          </div>
          <pre className="overflow-x-auto text-xs text-slate-300">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      <Button variant="outline" size="sm" onClick={() => document.querySelector<HTMLInputElement>("input[type=file]")?.click()}>
        Zgjidh skedar
      </Button>
    </div>
  );
}
