/**
 * Analytics event tracking — wraps Expo Insights (free, zero-config).
 * When migrating to Mixpanel/Amplitude later, only this file changes.
 */

// Event names — strongly typed
type TrackingEvent =
  | "app_open"
  | "sign_in"
  | "sign_out"
  | "child_add"
  | "child_switch"
  | "feeding_add"
  | "feeding_delete"
  | "sleep_start"
  | "sleep_end"
  | "diaper_add"
  | "growth_add"
  | "vaccine_mark_done"
  | "vaccine_mark_skipped"
  | "health_add_record"
  | "health_add_visit"
  | "milestone_toggle"
  | "photo_upload"
  | "community_ask"
  | "community_answer"
  | "ai_chat_send"
  | "family_create"
  | "family_join"
  | "shopping_list_create"
  | "screen_view";

type EventProperties = Record<string, string | number | boolean | null>;

// Current implementation: console log in dev, noop in prod.
// Expo Insights auto-tracks screen views and basic metrics.
// Replace with actual SDK when ready.

const IS_DEV = __DEV__;

export const analytics = {
  track(event: TrackingEvent, properties?: EventProperties) {
    if (IS_DEV) {
      console.log(`[Analytics] ${event}`, properties ?? "");
    }
    // TODO: Mixpanel.track(event, properties)
  },

  screen(name: string, properties?: EventProperties) {
    analytics.track("screen_view", { screen_name: name, ...properties });
  },

  identify(userId: string, traits?: EventProperties) {
    if (IS_DEV) {
      console.log(`[Analytics] identify: ${userId}`, traits ?? "");
    }
    // TODO: Mixpanel.identify(userId)
    // TODO: Mixpanel.getPeople().set(traits)
  },

  reset() {
    if (IS_DEV) {
      console.log("[Analytics] reset (sign out)");
    }
    // TODO: Mixpanel.reset()
  },
};
