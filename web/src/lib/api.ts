const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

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

export interface BottleneckAnalytics {
  total_dossiers: number;
  urgency_counts: Record<string, number>;
  procedure_counts: Record<string, number>;
  average_days_stuck: number;
  phase_stuck_ranking: Array<{
    dossier_id: string;
    applicant: string;
    days_stuck: number;
    urgency_level: string;
    phase_name: string;
  }>;
  appeal_deadlines: Array<{
    dossier_id: string;
    applicant: string;
    appeal_days_remaining: number;
    urgency_level: string;
  }>;
  critical_count: number;
  high_count: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, options);
  } catch {
    throw new ApiError(`Nuk lidhet me backend-in (${API}). Sigurohuni që serveri është aktiv.`);
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(typeof err.detail === "string" ? err.detail : "Kërkesa dështoi", res.status);
  }
  return res.json();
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
  file: File,
  documentName = "Çertifikatë Pronësie",
  uploadedBy = "admin"
): Promise<{ extracted_meta: Record<string, unknown>; dossier: Dossier }> {
  const form = new FormData();
  form.append("dossier_id", dossierId);
  form.append("document_name", documentName);
  form.append("uploaded_by", uploadedBy);
  form.append("file", file);
  return request("/api/documents/extract", { method: "POST", body: form });
}

export async function auditValuation(dossierId: string): Promise<unknown> {
  return request("/api/audit/valuation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dossier_id: dossierId }),
  });
}

export async function generateDocument(dossierId: string): Promise<{
  content: string;
  track_url: string;
  qr_code_base64: string;
  letter_type: string;
  html?: string;
  download_filename?: string;
}> {
  return request("/api/documents/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dossier_id: dossierId }),
  });
}

export async function fetchAnalytics(): Promise<BottleneckAnalytics> {
  return request<BottleneckAnalytics>("/api/analytics/bottlenecks");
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

export async function fetchNotifications(unreadOnly = false): Promise<Notification[]> {
  return request(`/api/notifications?unread_only=${unreadOnly}`);
}

export async function patchDossier(
  id: string,
  patch: Partial<Pick<Dossier, "current_phase" | "phase_name" | "days_stuck" | "urgency_level">>
): Promise<Dossier> {
  return request(`/api/dossiers/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
}

export async function approveDocument(
  dossierId: string,
  documentName: string
): Promise<{ dossier: Dossier }> {
  return request("/api/documents/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dossier_id: dossierId, document_name: documentName }),
  });
}

export async function fetchSampleDocument(dossierId: string): Promise<{
  title: string;
  content: string;
  track_url: string;
  qr_code_base64: string;
  html: string;
  download_filename: string;
}> {
  return request(`/api/documents/sample/${dossierId}`);
}

export function downloadHtml(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function documentFileUrl(dossierId: string, documentName: string): string {
  return `${API}/api/documents/file/${encodeURIComponent(dossierId)}/${encodeURIComponent(documentName)}`;
}

export async function sendDossierWhatsApp(
  dossierId: string,
  phone = "+355688446464"
): Promise<{
  sent: boolean;
  channel: string;
  phone: string;
  whatsapp: { mode: string; preview?: string; note?: string };
}> {
  return request("/api/notifications/whatsapp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dossier_id: dossierId, phone }),
  });
}

export async function fetchDemoQrTestDocument(): Promise<{
  html: string;
  download_filename: string;
  dossier_id: string;
  track_url: string;
}> {
  return request("/api/documents/demo-qr-test");
}

export async function loginCitizen(username: string, password: string) {
  return request<{ role: string; name: string; dossier_id?: string; token: string }>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}

export async function sendAdminOtp(phone: string) {
  return request<{
    session_id: string;
    phone: string;
    demo_code?: string;
  }>("/api/auth/otp/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, purpose: "admin_2fa" }),
  });
}

export async function verifyAdminOtp(sessionId: string, code: string) {
  return request<{ role: string; name: string; token: string; phone?: string }>("/api/auth/otp/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, code }),
  });
}
