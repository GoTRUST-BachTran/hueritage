// Design System Colors — HaBaNa BabyCare
// Source of truth: docs/architecture/design-system.md

export const colors = {
  primary: {
    50: "#FFF9E6",
    100: "#FFF0C2",
    200: "#FFE08A",
    light: "#FFD166",
    DEFAULT: "#F5B843",
    dark: "#D4922B",
    900: "#8B5E10",
  },
  background: "#FFF8F0",
  surface: { DEFAULT: "#FFFFFF", alt: "#FFF3E8" },
  border: { DEFAULT: "#F0E6DA", dark: "#D9CCBC" },
  text: {
    DEFAULT: "#2D2D2D",
    secondary: "#8B8178",
    light: "#B8AFA6",
    inverse: "#FFFFFF",
  },
  coral: { light: "#FFE0DB", DEFAULT: "#FF8A7A", dark: "#D4564A" },
  sage: { light: "#E0F2E0", DEFAULT: "#7BC47B", dark: "#4A9A4A" },
  sky: { light: "#DEEEFF", DEFAULT: "#6BB5FF", dark: "#3A8FE0" },
  lilac: { light: "#F0E4FF", DEFAULT: "#B88AE5", dark: "#8B5EBF" },
  peach: { light: "#FFE8D6", DEFAULT: "#FFAD7A", dark: "#D4824A" },
  mint: { light: "#D6F5F0", DEFAULT: "#6ECFBE", dark: "#3AAA96" },
} as const;

export const gradients = {
  primary: ["#FFD166", "#F5B843"] as const,
  warm: ["#FFF8F0", "#FFE8D6"] as const,
  celebration: ["#FFD166", "#FF8A7A"] as const,
  ai: ["#F0E4FF", "#DEEEFF"] as const,
};
