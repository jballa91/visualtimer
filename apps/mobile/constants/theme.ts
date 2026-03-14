export const colors = {
  // Backgrounds
  appBg: "#111",
  surface: "#1c1c1e",
  surfaceElevated: "#252525",

  // Borders
  border: "#3a3a3a",
  borderSubtle: "#2a2a2a",
  borderMuted: "#444",
  borderFaint: "#333",
  borderPicker: "#2f2f2f",

  // Accent
  accent: "#4f9cff",
  accentBg: "#1a3a5a",
  accentDeep: "#1e3a8a",

  // Semantic
  confirm: "#60a5fa",
  danger: "#f28b96",
  dangerDeep: "#b23a48",

  // Text
  text: "#fff",
  textMuted: "#d1d5db",
  textFaint: "#aaa",
  textPlaceholder: "#8a8a8a",

  // Overlays
  overlay: "rgba(0,0,0,0.5)" as const,
  overlayLight: "rgba(0,0,0,0.45)" as const,
} as const;

export const radius = {
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  full: 999,
} as const;
