---
title: "HaBaNa BabyCare — Sprint Plan to Production"
description: "Roadmap hoàn chỉnh từ trạng thái hiện tại đến App Store: UI/UX polish, feature completion, testing, CI/CD, deployment"
status: in-progress
priority: P1
effort: 80h
branch: main
tags: [mobile, react-native, supabase, ui-ux, testing, deployment, production]
created: 2026-03-19
---

# HaBaNa BabyCare — Sprint Plan to Production

## Trạng thái hiện tại (Post TanStack Query Refactor)

| Hạng mục | % | Ghi chú |
|----------|---|---------|
| **TanStack Query refactor** | 100% | 18/18 hooks, 20 services, queryKeys, cache persistence |
| **UI Components** | 90% | 14 atoms + 13 molecules + 3 layouts |
| **Design System** | 100% | NativeWind + Tailwind theme + Reanimated animations |
| **Auth flow** | 95% | Admin-created users + PIN login + change-pin (OTP đã bỏ) |
| **Offline sync** | 95% | Queue store + offlineAware + TanStack retry |
| **Security** | 95% | SecureStore auth, RLS policies, no key exposure |
| **Tests** | 70% | 97 automated tests (20 suites), Jest + RTL, E2E chưa có |
| **CI/CD** | 60% | GitHub Actions CI, analytics, Sentry stub — cần account setup |
| **Screens complete** | 70% | Home/Tracker/Growth done, AI/Community partial |

## Roadmap — 6 Sprints

| # | Sprint | Focus | Effort | Status | Link |
|---|--------|-------|--------|--------|------|
| 1 | UI/UX Polish + Skeleton States | Loading, empty, error states cho mọi screen | 10h | **Done** | [phase-01](./phase-01-uiux-polish.md) |
| 2 | Feature Completion — Auth, Charts, Seed Data | Auth done (no OTP), growth charts, seed data | 16h | **~80%** | [phase-02](./phase-02-feature-completion.md) |
| 3 | Feature Completion — AI, Community, Notifications | GLM-4.7, Q&A moderation, push rules | 12h | Blocked | [phase-03](./phase-03-ai-community.md) |
| 4 | Testing — Unit, Integration, E2E | Jest + RTL, 97 tests passing | 16h | **Partial** | [phase-04](./phase-04-testing.md) |
| 5 | CI/CD + Error Tracking + Analytics | GitHub Actions, Sentry stub, analytics | 10h | **Partial** | [phase-05](./phase-05-cicd-monitoring.md) |
| 6 | Production Deploy — TestFlight + Play Store | EAS submit, store listing, OTA | 16h | Blocked | [phase-06](./phase-06-production-deploy.md) |

**Tổng effort**: ~80h (~2 tuần full-time hoặc ~4 tuần part-time)

## Kiến trúc tổng quan

```
┌─────────────────────────────────────────────┐
│  App Store / Play Store                     │
│  ├── EAS Build (production channel)         │
│  └── OTA Updates (expo-updates)             │
├─────────────────────────────────────────────┤
│  CI/CD: GitHub Actions                      │
│  ├── Lint + Type check                      │
│  ├── Jest unit tests                        │
│  ├── EAS build --platform all               │
│  └── Sentry sourcemap upload                │
├─────────────────────────────────────────────┤
│  Mobile App (Expo SDK 55)                   │
│  ├── Screens (Expo Router)                  │
│  ├── TanStack Query (cache + offline)       │
│  ├── Services (pure async, testable)        │
│  ├── Zustand (auth, child, offline queue)   │
│  └── NativeWind (styling)                   │
├─────────────────────────────────────────────┤
│  Backend: Supabase                          │
│  ├── Auth (Phone OTP + JWT)                 │
│  ├── Database (40+ tables, RLS)             │
│  ├── Edge Functions (AI proxy)              │
│  ├── Realtime (notifications)               │
│  └── Storage (avatars, photos)              │
└─────────────────────────────────────────────┘
```

## Tech Decisions (Confirmed)

| # | Decision | Choice | Rationale |
|---|----------|--------|-----------|
| 1 | Chart | react-native-gifted-charts | Lightweight, active, no Skia dep |
| 2 | E2E | Maestro | YAML, 5min setup, Expo native |
| 3 | Analytics | Expo Insights → Mixpanel later | Free, zero config |
| 4 | AI | Gemini Flash → Claude Haiku later | Cheapest, fastest, free tier |
| 5 | Landing | GitHub Pages | Simple, free, HTTPS |

## Dependencies

- Supabase cloud migrations chưa push — **cần `supabase db push`**
- AI API key — **blocker cho Sprint 3** (user sẽ gửi sau)
- Apple Developer Account — **blocker cho Sprint 6**
- Google Play Console — **blocker cho Sprint 6**

## Nguyên tắc xuyên suốt

1. **KISS** — Không over-engineer, giữ simple cho MVP
2. **Offline-first** — Mọi feature phải hoạt động offline cơ bản
3. **Vietnamese 100%** — UI, error messages, notifications, content
4. **Accessibility** — Touch 44pt+, contrast WCAG AAA, screen reader labels
5. **Post-sprint checklist** — Type check → Test → Docs update → Commit
