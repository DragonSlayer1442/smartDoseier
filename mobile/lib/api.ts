import { getApiUrl } from "./config";

export interface Dossier {
  dossier_id: string;
  procedure_type: string;
  current_phase: number;
  phase_name: string;
  days_stuck: number;
  urgency_level: string;
  appeal_days_remaining: number | null;
  applicant: {
    full_name: string;
    nid: string;
    family_members_count: number;
    monthly_income_lek: number | null;
  };
  property: {
    address: string;
    cadastral_zone: string;
    base_value_lek: number;
    current_owner_institutional: string;
  };
  workflow_history: Array<{
    phase: number;
    status: string;
    date: string;
    notes?: string;
  }>;
  documents: Array<{
    document_name: string;
    status: string;
    extracted_meta: Record<string, unknown> | null;
  }>;
  ai_engine_metadata: {
    legal_basis: string;
    financial_audit_prediction: string;
    process_bottleneck_warning: string;
    next_step_action: string;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const base = getApiUrl();
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      `Nuk lidhet me serverin (${base}). Sigurohuni që backend është aktiv dhe telefoni është në të njëjtën WiFi.`
    );
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    const detail = typeof err.detail === "string" ? err.detail : "Kërkesa dështoi";
    throw new ApiError(detail, res.status);
  }
  return res.json();
}

export async function checkHealth(): Promise<{ status: string; gemini_configured: boolean }> {
  return request("/api/health");
}

export async function fetchDossiers(): Promise<Dossier[]> {
  return request<Dossier[]>("/api/dossiers");
}

export async function fetchDossier(id: string): Promise<Dossier> {
  return request<Dossier>(`/api/dossiers/${id}`);
}

export async function postChat(
  message: string,
  dossierId?: string
): Promise<{ response: string; model: string }> {
  return request("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, dossier_id: dossierId }),
  });
}

export async function extractDocument(
  dossierId: string,
  uri: string,
  fileName: string,
  mimeType = "image/jpeg"
): Promise<{ extracted_meta: Record<string, unknown>; dossier: Dossier }> {
  const form = new FormData();
  form.append("dossier_id", dossierId);
  form.append("document_name", "Dokument i Skanuar");
  form.append("file", {
    uri,
    name: fileName,
    type: mimeType,
  } as unknown as Blob);
  return request("/api/documents/extract", { method: "POST", body: form });
}

export function parseDossierIdFromQr(data: string): string | null {
  const trimmed = data.trim();
  if (trimmed.startsWith("DOS-")) return trimmed.split("/").pop()?.split("?")[0] ?? trimmed;
  const trackMatch = trimmed.match(/track\/(DOS-[^/?#]+)/i);
  if (trackMatch) return trackMatch[1];
  const idMatch = trimmed.match(/(DOS-\d{4}-[A-Z]+-\d+)/i);
  return idMatch ? idMatch[1].toUpperCase() : null;
}
