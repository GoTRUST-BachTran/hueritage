// Design Tokens — HaBaNa BabyCare
// Spring configs, haptic mappings, and animation constants

import { WithSpringConfig } from "react-native-reanimated";

// ─── Spring Configs ──────────────────────────────────────
export const springs: Record<string, WithSpringConfig> = {
  default: { damping: 15, stiffness: 150 },
  bouncy: { damping: 10, stiffness: 200 },
  gentle: { damping: 20, stiffness: 100 },
};

// ─── Animation Durations (ms) ────────────────────────────
export const durations = {
  fast: 150,
  normal: 250,
  slow: 300,
  toast: 2500,
  skeleton: 1500,
  celebration: 2500,
} as const;

// ─── Radii (px) ──────────────────────────────────────────
export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  full: 9999,
} as const;

// ─── Touch Targets ───────────────────────────────────────
export const touchTargets = {
  min: 40,
  recommended: 44,
  button: 52,
  listItem: 56,
} as const;

// ─── Icon Sizes ──────────────────────────────────────────
export const iconSizes = {
  sm: 16,
  md: 20,
  default: 24,
  lg: 32,
  hero: 48,
} as const;

// ─── Avatar Sizes ────────────────────────────────────────
export const avatarSizes = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 56,
  xl: 80,
} as const;

// ─── Haptic Map ──────────────────────────────────────────
// Maps UI actions → expo-haptics method names
export const hapticMap = {
  buttonPress: "impactLight",
  checkboxCheck: "impactMedium",
  fabPress: "impactHeavy",
  delete: "notificationWarning",
  milestone: "notificationSuccess",
  error: "notificationError",
  pullRefresh: "impactLight",
  swipeAction: "impactLight",
  longPress: "impactMedium",
} as const;
