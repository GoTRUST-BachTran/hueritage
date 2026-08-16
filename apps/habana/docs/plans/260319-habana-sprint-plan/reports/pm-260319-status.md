# HaBaNa BabyCare — PM Status Report
> Date: 2026-03-19 | Sprint Plan: 260319

## Progress Overview

| # | Sprint | Effort | Status | Blocker | Khả thi trong session? |
|---|--------|--------|--------|---------|------------------------|
| 1 | UI/UX Polish | 10h | **DONE** | — | — |
| 2 | Feature Completion (Auth, Charts, Seed) | 16h | Pending | Supabase cloud | **Partial** — code-only, cần Supabase |
| 3 | AI + Community + Notifications | 12h | Pending | Gemini API key | **Partial** — UI polish + offline fallback |
| 4 | Testing | 16h | Pending | Phase 1-3 stable | **YES** — không cần external deps |
| 5 | CI/CD + Monitoring | 10h | Pending | Phase 4 | **Partial** — workflow files + analytics code |
| 6 | Production Deploy | 16h | Pending | Apple/Google accounts | **NO** — cần accounts + manual steps |

## Phase 1 Completed — Sprint 1 Deliverables

| Item | Files Touched | Status |
|------|--------------|--------|
| SkeletonList component | `components/shared/SkeletonList.tsx` | Created |
| SwipeToDelete component | `components/shared/SwipeToDelete.tsx` | Created |
| Skeleton loading — 12 screens | home, feeding, sleep, diaper, growth, health, milestones, vaccines, recipes, food-intro, activities, community | Integrated |
| SwipeToDelete — 6 screens | feeding, sleep, diaper, growth, health (symptoms + visits) | Integrated |
| Accessibility labels | ChildSwitcher, StatCard, EmptyState, Home (5 buttons) | Added |
| `useChildren.isLoading` | `hooks/useChildren.ts` | Exposed |
| Barrel exports | `components/shared/index.ts` | Updated |
| TypeScript check | `npx tsc --noEmit` | 0 errors |
| Build verify | `npx expo export --platform ios` | 8.8MB OK |

## Đề xuất thứ tự tiếp theo

### Ưu tiên 1: Sprint 4 (Testing) — làm NGAY
**Lý do**: Không cần external dependencies. Service layer + hooks đã refactor xong (pure async, testable). 200+ manual test cases sẵn sàng convert. CI/CD (Sprint 5) cần tests pass trước.

**Scope thực tế trong session:**
1. Jest config + setup (mock Supabase, SecureStore, NetInfo)
2. 10 service unit test files (20 services × ~4 tests each)
3. 5-8 hook integration tests (core hooks: children, feeding, sleep, growth, vaccination)
4. 5 component snapshot tests

### Ưu tiên 2: Sprint 2 (Feature Completion) — code-only parts
**Scope thực tế:**
- `GrowthChart.tsx` — chart component (react-native-gifted-charts)
- `PhotoPicker.tsx` — image picker + resize
- `services/storage.ts` — upload helpers
- Seed SQL files (vaccines BYT, supplements, milestones)
- OTP screen UI (actual Supabase integration cần cloud project)

### Ưu tiên 3: Sprint 5 (CI/CD) — workflow files
**Scope thực tế:**
- GitHub Actions YAML files
- `lib/analytics.ts` event tracking
- Sentry init code (actual project setup cần account)

### Skip cho sau: Sprint 3 (AI) + Sprint 6 (Deploy)
Sprint 3 cần Gemini API key. Sprint 6 cần Apple/Google accounts. Cả hai cần manual external setup.

## Blockers Cần User Action

| Blocker | Cần cho | Action Required |
|---------|---------|-----------------|
| Supabase cloud project | Sprint 2+ | Verify project running, enable Phone Auth |
| Gemini Flash API key | Sprint 3 | Register + get API key |
| Apple Developer Account | Sprint 6 | $99/year enrollment |
| Google Play Console | Sprint 6 | $25 one-time |

## Đề xuất plan thực thi

```
Session hiện tại:
  Sprint 4 (Testing)     → Jest setup + service tests + hook tests
  Sprint 2 (partial)     → GrowthChart + PhotoPicker + seed SQL
  Sprint 5 (partial)     → GitHub Actions YAML + analytics code

User cần setup:
  Supabase cloud         → enable Phone Auth, run migrations
  Gemini API             → get key, set env var
  Apple/Google accounts  → enrollment

Session sau:
  Sprint 2 (remaining)   → OTP integration với Supabase
  Sprint 3               → Edge Function + AI chat + notifications
  Sprint 6               → Store listing + submit
```

## Risk Assessment

| Risk | Level | Note |
|------|-------|------|
| Test mock phức tạp cho Supabase chain | Medium | Tạo shared mock factory |
| react-native-gifted-charts chưa test | Low | Đã confirm trong tech decisions |
| Bundle size tăng sau thêm chart + sentry | Low | Tree-shakeable, monitor |
