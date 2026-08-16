/**
 * Sentry error tracking — wraps @sentry/react-native.
 * Currently a stub that logs in dev. Replace with real Sentry init when
 * SENTRY_DSN is configured in app.config.ts extras.
 *
 * Install when ready:
 *   npx expo install @sentry/react-native
 *   Add Sentry.wrap() around root component in app/_layout.tsx
 */

import Constants from "expo-constants";

const IS_DEV = __DEV__;
const SENTRY_DSN =
  Constants.expoConfig?.extra?.sentryDsn ??
  process.env.EXPO_PUBLIC_SENTRY_DSN ??
  "";

// Stub types — remove when @sentry/react-native is installed
type SeverityLevel = "fatal" | "error" | "warning" | "info" | "debug";
type Breadcrumb = {
  category?: string;
  message?: string;
  data?: Record<string, unknown>;
  level?: SeverityLevel;
};

export const sentry = {
  /**
   * Initialize Sentry. Call once in app/_layout.tsx.
   * No-op until SENTRY_DSN is configured.
   */
  init() {
    if (!SENTRY_DSN) {
      if (IS_DEV) {
        console.log("[Sentry] No DSN configured — error tracking disabled");
      }
      return;
    }

    // TODO: Replace with actual Sentry init:
    // import * as Sentry from "@sentry/react-native";
    // Sentry.init({
    //   dsn: SENTRY_DSN,
    //   environment: IS_DEV ? "development" : "production",
    //   tracesSampleRate: IS_DEV ? 1.0 : 0.2,
    //   enableAutoSessionTracking: true,
    //   attachScreenshot: true,
    //   debug: IS_DEV,
    // });

    if (IS_DEV) {
      console.log("[Sentry] Initialized (stub) with DSN:", SENTRY_DSN);
    }
  },

  /**
   * Capture an exception.
   */
  captureException(error: Error, context?: Record<string, unknown>) {
    if (IS_DEV) {
      console.error("[Sentry] Exception:", error.message, context ?? "");
    }
    // TODO: Sentry.captureException(error, { extra: context });
  },

  /**
   * Capture a message.
   */
  captureMessage(message: string, level: SeverityLevel = "info") {
    if (IS_DEV) {
      console.log(`[Sentry] ${level}: ${message}`);
    }
    // TODO: Sentry.captureMessage(message, level);
  },

  /**
   * Add a breadcrumb for debugging context.
   */
  addBreadcrumb(breadcrumb: Breadcrumb) {
    if (IS_DEV) {
      console.log(
        `[Sentry] Breadcrumb: ${breadcrumb.category} — ${breadcrumb.message}`,
      );
    }
    // TODO: Sentry.addBreadcrumb(breadcrumb);
  },

  /**
   * Set user context for error reports.
   */
  setUser(user: { id: string; email?: string } | null) {
    if (IS_DEV) {
      console.log("[Sentry] Set user:", user?.id ?? "cleared");
    }
    // TODO: Sentry.setUser(user);
  },

  /**
   * Wrap root component for automatic error boundary.
   * Returns the component as-is until Sentry is installed.
   */
  wrap<T>(component: T): T {
    // TODO: return Sentry.wrap(component) as T;
    return component;
  },
};
