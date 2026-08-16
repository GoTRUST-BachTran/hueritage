---
title: "HaBaNa TanStack Query Refactor"
description: "Refactor toàn bộ data layer từ raw useState/useEffect sang TanStack Query, fix infinite re-render, waterfall, auth race condition"
status: completed
priority: P1
effort: 20h
branch: refactor/tanstack-query
tags: [refactor, frontend, react-native, performance, supabase]
created: 2026-03-19
updated: 2026-03-19
---

# HaBaNa TanStack Query Refactor

## Overview

Toàn bộ 25 hooks hiện tại dùng pattern `useState` + `useEffect` + `supabase.from().select()` thủ công. TanStack Query v5 đã cài nhưng **không được sử dụng**. Điều này gây:

- **Infinite re-render** (useCallback deps tạo mới mỗi render)
- **Waterfall requests** (10-15 round-trips tuần tự cho Home screen)
- **Không cache** (mỗi lần navigate = gọi lại tất cả API)
- **Auth race condition** (getSession vs onAuthStateChange)
- **Network polling lãng phí** (fetch Supabase mỗi 30s thay vì event-driven)
- **Auth tokens trong AsyncStorage** (không encrypted, nên dùng SecureStore)
- **Memory leaks** (subscriptions không cleanup đúng)

## Architecture Mới

```
Screen (UI only, no data logic)
  └→ useXxxQuery() / useXxxMutation()     ← TanStack Query hooks (cache, retry, dedup)
      └→ xxxService.getAll() / .create()  ← Pure async functions (testable)
          └→ supabase.from("xxx")         ← Supabase client (SecureStore auth)
```

**Nguồn tham khảo (gotrust-os skills):**
- `.claude/skills/expo-supabase/SKILL.md` — Auth, TanStack Query + Supabase patterns
- `.claude/skills/react-native/` — Performance, offline-first, memory management
- `.claude/skills/supabase-postgres-best-practices/` — RLS optimization, query performance
- `.agent/rules/` — Code quality, docs sync, post-feature checklist

## Nguyên tắc xuyên suốt

### Từ gotrust-os governance:
1. **Post-feature checklist**: Sau mỗi phase → run tests → update docs → verify
2. **Docs sync**: Code thay đổi → docs PHẢI cập nhật (data-model.md, component-library.md, SRS.md)
3. **TypeScript strict**: Không `any`, dùng `unknown` + type guards. Không `@ts-ignore`
4. **Memory leak prevention**: Mọi `useEffect` có subscription → PHẢI return cleanup
5. **Touch targets**: ≥ 44×44pt (WCAG)
6. **Vietnamese localization**: dd/MM/yyyy, 24h, kg/cm/°C/ml, tiếng Việt 100%

### Từ expo-supabase skill:
7. **SecureStore cho auth**: Dùng SecureStoreAdapter thay AsyncStorage cho tokens
8. **AppState-aware refresh**: Start/stop token auto-refresh theo app state
9. **Query cache persistence**: `persistQueryClient` + AsyncStorage cho query cache
10. **Realtime AppState-aware**: Pause subscriptions khi app backgrounded

### Từ react-native skill:
11. **FlashList thay FlatList**: Cho mọi danh sách tracking logs
12. **expo-image thay Image**: Cho mọi hình ảnh (avatar, recipe photos)
13. **Service layer testable**: Pure async functions, throw on error

## Phases

| # | Phase | Status | Effort | Link |
|---|-------|--------|--------|------|
| 0 | Foundation — QueryClient, SecureStore Auth, Network, Cache Persistence | **Done** | 4h | [phase-00](./phase-00-foundation.md) |
| 1 | Auth + Onboarding (10 screens) | **Done** | 2.5h | [phase-01](./phase-01-auth-onboarding.md) |
| 2 | Home + Family + Children | **Done** | 2.5h | [phase-02](./phase-02-home-family.md) |
| 3 | Tracker — Feeding, Sleep, Diaper, Growth, Checklist | **Done** | 4h | [phase-03](./phase-03-tracker.md) |
| 4 | Nutrition + Health — Recipes, Food Intro, Vaccines, Supplements | **Done** | 3h | [phase-04](./phase-04-nutrition-health.md) |
| 5 | Discover + More — Articles, Community, AI Chat, Settings | **Done** | 3h | [phase-05](./phase-05-discover-more.md) |

## Dependencies

- TanStack Query v5 (đã cài)
- `@react-native-community/netinfo` (cần cài thêm)
- `@tanstack/query-async-storage-persister` (cần cài thêm)
- `@tanstack/react-query-persist-client` (cần cài thêm)
- Supabase project running (cloud + local)

## Quy tắc chung cho mọi phase

1. **Service file**: `services/{domain}.ts` — pure async, throw on error, return typed data
2. **Hook file**: `hooks/use{Domain}.ts` — thin wrapper `useQuery`/`useMutation`
3. **Query keys**: `queryKeys.ts` — centralized, hierarchical
4. **Cleanup**: Mọi subscription (Realtime, AppState, NetInfo) → cleanup trong useEffect return
5. **FlashList**: Dùng thay FlatList cho mọi list > 10 items
6. **Post-phase checklist**:
   - [ ] Test trên device/simulator
   - [ ] Verify không infinite re-render (console log count)
   - [ ] Verify memory không leak (navigate 20 lần)
   - [ ] Update docs nếu API/types thay đổi
7. **Offline**: `offlineAware.ts` cho mutations + TanStack Query retry cho queries + cache persistence

## Không nằm trong scope (tách riêng)

- **WatermelonDB**: BRD đề cập Phase 6, refactor này tập trung TanStack Query trước
- **Supabase RLS index optimization**: Cần access DB trực tiếp, tách migration riêng
- **Test implementation**: 200+ test cases đã viết trong docs/test-cases.md, implement sau refactor
- **Realtime subscriptions**: Chỉ setup foundation, implement cho specific features sau
