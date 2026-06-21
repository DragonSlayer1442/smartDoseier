import type { Notification } from "@/lib/api";

/** Notification types shown in the citizen app */
export const CITIZEN_NOTIFICATION_TYPES = new Set([
  "citizen_upload_ack",
  "citizen_status",
  "document_approved",
]);

/** Notification types shown in the admin inbox */
export const ADMIN_NOTIFICATION_TYPES = new Set([
  "document_upload",
  "document_approved",
  "urgency_resolved",
]);

export function filterCitizenNotifications(
  items: Notification[],
  dossierIds: string[],
): Notification[] {
  const ids = new Set(dossierIds);
  return items.filter(
    (n) => ids.has(n.dossier_id) && CITIZEN_NOTIFICATION_TYPES.has(n.type),
  );
}

export function filterAdminNotifications(items: Notification[]): Notification[] {
  return items.filter((n) => ADMIN_NOTIFICATION_TYPES.has(n.type));
}

export function notificationIcon(type: string): "cloud-upload-outline" | "checkmark-circle-outline" | "notifications-outline" {
  switch (type) {
    case "citizen_upload_ack":
      return "cloud-upload-outline";
    case "citizen_status":
    case "document_approved":
      return "checkmark-circle-outline";
    default:
      return "notifications-outline";
  }
}
