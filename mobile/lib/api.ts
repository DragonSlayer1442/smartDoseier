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
    verification_source?: string;
    uploaded_by?: string;
    upload_file?: string;
    upload_mime?: string;
    extracted_meta: Record<string, unknown> | null;
  }>;
  ai_engine_metadata: {
    legal_basis: string;
    financial_audit_prediction: string;
    process_bottleneck_warning: string;
    next_step_action: string;
  };
}

export interface Notification {
  id: string;
  type: string;
  dossier_id: string;
  title: string;
  message: string;
  urgency_before?: string;
  urgency_after?: string;
  read: boolean;
  created_at: string;
}

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

function cleanErrorMessage(raw: string): string {
  return raw.replace(/\x1b\[[0-9;]*m/g, "").split("\n").map((l) => l.trim()).filter(Boolean).pop() ?? raw;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const base = getApiUrl();
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      ...options,
      headers: { Accept: "application/json", ...(options?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(
      `Nuk lidhet me serverin (${base}). Sigurohuni që backend është aktiv dhe telefoni është në të njëjtën WiFi.`
    );
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    const detail = typeof err.detail === "string" ? cleanErrorMessage(err.detail) : "Kërkesa dështoi";
    throw new ApiError(detail, res.status);
  }
  return res.json();
}

export async function checkHealth() {
  return request<{ status: string; gemini_configured: boolean }>("/api/health");
}

export async function sendOtp(phone: string, purpose = "admin_2fa") {
  return request<{
    session_id: string;
    expires_in: number;
    phone: string;
    role: string;
    channel: string;
    demo_code?: string;
    delivery: { mode: string; sent: boolean };
  }>("/api/auth/otp/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, purpose }),
  });
}

export async function verifyOtp(sessionId: string, code: string) {
  return request<{ role: string; name: string; token: string; dossier_id?: string; nid?: string; phone?: string }>(
    "/api/auth/otp/verify",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, code }),
    }
  );
}

export async function sendDossierWhatsApp(dossierId: string, phone = "+355688446464") {
  return request<{
    sent: boolean;
    channel: string;
    phone: string;
    whatsapp: {
      mode: string;
      preview?: string;
      setup?: { activate_url?: string; steps?: string[] };
    };
  }>("/api/notifications/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, dossier_id: dossierId }),
    }
  );
}

/** @deprecated Use sendDossierWhatsApp — SMS is OTP-only */
export async function sendDossierSms(phone: string, dossierId: string, channel: "sms" | "whatsapp" = "whatsapp") {
  return sendDossierWhatsApp(dossierId, phone);
}

export async function login(username: string, password: string) {
  return request<{ role: string; name: string; dossier_id?: string; token: string }>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}

export async function fetchCitizenDossiers(nid: string) {
  return request<Dossier[]>(`/api/citizen/dossiers?nid=${encodeURIComponent(nid)}`);
}

export async function fetchDossiers() {
  return request<Dossier[]>("/api/dossiers");
}

export async function fetchDossier(id: string) {
  return request<Dossier>(`/api/dossiers/${id}`);
}

export async function fetchNotifications(unreadOnly = true) {
  return request<Notification[]>(`/api/notifications?unread_only=${unreadOnly}`);
}

export async function markNotificationRead(notificationId: string) {
  return request<Notification>(`/api/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export async function approveDocument(dossierId: string, documentName: string) {
  return request<{ dossier: Dossier }>("/api/documents/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dossier_id: dossierId, document_name: documentName }),
  });
}

export async function fetchSampleDocument(dossierId: string) {
  return request<{
    title: string;
    content: string;
    track_url: string;
    qr_code_base64: string;
  }>(`/api/documents/sample/${dossierId}`);
}

export async function postChat(message: string, dossierId?: string) {
  return request<{ response: string; model: string }>("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, dossier_id: dossierId }),
  });
}

export async function extractDocument(
  dossierId: string,
  uri: string,
  fileName: string,
  documentName: string,
  uploadedBy: "citizen" | "admin" = "citizen",
  mimeType = "image/jpeg"
) {
  const form = new FormData();
  form.append("dossier_id", dossierId);
  form.append("document_name", documentName);
  form.append("uploaded_by", uploadedBy);
  form.append("file", { uri, name: fileName, type: mimeType } as unknown as Blob);
  return request<{ extracted_meta: Record<string, unknown>; dossier: Dossier }>(
    "/api/documents/extract",
    { method: "POST", body: form }
  );
}

export function documentFileUrl(dossierId: string, documentName: string): string {
  return `${getApiUrl()}/api/documents/file/${encodeURIComponent(dossierId)}/${encodeURIComponent(documentName)}`;
}

export function parseDossierIdFromQr(data: string): string | null {
  const trimmed = data.trim();
  if (trimmed.startsWith("DOS-")) return trimmed.split("/").pop()?.split("?")[0] ?? trimmed;
  const trackMatch = trimmed.match(/track\/(DOS-[^/?#]+)/i);
  if (trackMatch) return trackMatch[1];
  const idMatch = trimmed.match(/(DOS-\d{4}-[A-Z]+-\d+)/i);
  return idMatch ? idMatch[1].toUpperCase() : null;
}
