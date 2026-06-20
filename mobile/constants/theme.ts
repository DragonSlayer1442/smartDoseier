/** PropertyFlow — clean, accessible civic UI */
export const colors = {
  bg: "#F8FAFC",
  bgCard: "#FFFFFF",
  bgMuted: "#F1F5F9",
  primary: "#4F46E5",
  primaryLight: "#6366F1",
  primarySoft: "#EEF2FF",
  success: "#059669",
  successSoft: "#ECFDF5",
  warning: "#D97706",
  warningSoft: "#FFFBEB",
  error: "#DC2626",
  errorSoft: "#FEF2F2",
  text: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  // legacy
  ink: "#F8FAFC",
  inkLight: "#FFFFFF",
  inkMuted: "#E2E8F0",
  paper: "#0F172A",
  terracotta: "#4F46E5",
  terracottaLight: "#6366F1",
  bureauRed: "#DC2626",
  sage: "#059669",
  sageLight: "#10B981",
  gold: "#D97706",
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#CA8A04",
  low: "#64748B",
  white: "#FFFFFF",
  glass: "#FFFFFF",
  glassBorder: "#E2E8F0",
  overlay: "rgba(15, 23, 42, 0.5)",
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 };

export const typography = {
  hero: { fontSize: 28, fontWeight: "800" as const },
  title: { fontSize: 20, fontWeight: "700" as const },
  subtitle: { fontSize: 16, fontWeight: "600" as const },
  body: { fontSize: 15, fontWeight: "400" as const, lineHeight: 22 },
  caption: { fontSize: 12, fontWeight: "500" as const },
  mono: { fontSize: 13, fontFamily: "monospace" as const },
};

export function urgencyColor(level: string): string {
  switch (level) {
    case "CRITICAL": return colors.critical;
    case "HIGH": return colors.high;
    case "MEDIUM": return colors.medium;
    default: return colors.low;
  }
}

export function urgencyBg(level: string): string {
  switch (level) {
    case "CRITICAL": return colors.errorSoft;
    case "HIGH": return colors.warningSoft;
    case "MEDIUM": return "#FEFCE8";
    default: return colors.bgMuted;
  }
}
