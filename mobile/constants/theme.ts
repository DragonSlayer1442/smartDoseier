/** Civic institutional palette — inspired by Albanian public archives & official documents */
export const colors = {
  ink: "#0B1F3A",
  inkLight: "#132D4F",
  inkMuted: "#1E3A5F",
  paper: "#F7F3EB",
  paperDim: "#E8E2D6",
  terracotta: "#C4724A",
  terracottaLight: "#D4896A",
  bureauRed: "#C41E3A",
  sage: "#3D6B59",
  sageLight: "#4F8A72",
  gold: "#B8952E",
  textPrimary: "#F7F3EB",
  textSecondary: "#A8B8C8",
  textMuted: "#6B7D8F",
  critical: "#E63946",
  high: "#E76F51",
  medium: "#F4A261",
  low: "#8EA4B8",
  white: "#FFFFFF",
  overlay: "rgba(11, 31, 58, 0.85)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const typography = {
  hero: { fontSize: 32, fontWeight: "800" as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: "700" as const },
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
