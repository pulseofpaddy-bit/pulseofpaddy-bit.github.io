export const tokens = {
  font: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  radius: { sm: 10, md: 16, lg: 22, xl: 30, pill: 999 },
  space: { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 },
  tap: 44,
  light: {
    bg: "#e9e9f5",
    bgElevated: "#ffffff",
    text: "#22264a",
    textMuted: "#6d6488",
    textFaint: "#9aa0b8",
    border: "rgba(34, 38, 74, 0.1)",
    accent: "#22264a",
    accentSoft: "rgba(34, 38, 74, 0.1)",
    nav: "rgba(233, 233, 245, 0.92)",
    danger: "#be123c",
    shadow: "8px 10px 20px rgba(180, 184, 214, 0.45), -6px -6px 16px rgba(255,255,255,0.9)",
  },
  dark: {
    bg: "#12152c",
    bgElevated: "#1c2140",
    text: "#f3f5ff",
    textMuted: "#a7adc8",
    textFaint: "rgba(243,245,255,0.45)",
    border: "rgba(255,255,255,0.1)",
    accent: "#9eb6ff",
    accentSoft: "rgba(158, 182, 255, 0.16)",
    nav: "rgba(16, 18, 40, 0.92)",
    danger: "#fb7185",
    shadow: "none",
  },
};

export function palette(isDark) {
  return isDark ? tokens.dark : tokens.light;
}

// Home shell. Later screens can use the same navy glass look.
export const homeTheme = {
  light: {
    bg: "#e9e9f5",
    ink: "#22264a",
    muted: "#8b90a8",
    header: "linear-gradient(165deg, #2a3168 0%, #22264a 42%, #1a1e3d 100%)",
    headerSolid: "#22264a",
    glass: "linear-gradient(180deg, rgba(255,255,255,0.78), rgba(255,255,255,0.46))",
    glassBorder: "rgba(255,255,255,0.85)",
    shadow: "8px 10px 20px rgba(180, 184, 214, 0.55), -6px -6px 16px rgba(255,255,255,0.9)",
    inset: "inset 0 1px 0 rgba(255,255,255,0.8)",
    glow: "#9ec9ff",
    focus: "#3a3f7a",
    chip: "#22264a",
    chipText: "#f4f6ff",
    search: "rgba(14, 16, 36, 0.45)",
  },
  dark: {
    bg: "#12152c",
    ink: "#f3f5ff",
    muted: "#a7adc8",
    header: "linear-gradient(165deg, #1a1e3c 0%, #101228 100%)",
    headerSolid: "#101228",
    glass: "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.05))",
    glassBorder: "rgba(255,255,255,0.14)",
    shadow: "8px 10px 22px rgba(0,0,0,0.45), -4px -4px 14px rgba(255,255,255,0.04)",
    inset: "inset 0 1px 0 rgba(255,255,255,0.16)",
    glow: "#8eb6ff",
    focus: "#9eb6ff",
    chip: "#2a3168",
    chipText: "#f4f6ff",
    search: "rgba(0, 0, 0, 0.35)",
  },
};

export function homePalette(isDark) {
  return isDark ? homeTheme.dark : homeTheme.light;
}
