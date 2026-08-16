# Phase 4: Testing — Unit, Integration, E2E

## Overview

| Thuộc tính | Giá trị |
|------------|---------|
| Priority | P1 |
| Effort | 16h |
| Status | **Partially Done** |
| Blocker | E2E (Maestro) cần device/simulator |

Setup test infrastructure và viết tests. Target: 80% coverage cho services + hooks, E2E cho critical flows. Hiện tại: 0% test coverage, 200+ manual test cases đã viết trong `docs/test-cases.md`.

## Key Insights

- 20 service files: Pure async, dễ test với mocked Supabase client
- 18 hooks: Cần `renderHook` + mocked QueryClient
- 46 screen files: E2E qua Detox hoặc Maestro
- Manual test cases: `docs/test-cases.md` — 200+ scenarios sẵn sàng convert

## Requirements

### Tools
- **Unit/Integration**: Jest + @testing-library/react-native
- **E2E**: Maestro (simpler than Detox, YAML-based)
- **Coverage**: Istanbul (built into Jest)

### Coverage Targets
| Layer | Target | Priority |
|-------|--------|----------|
| Services | 90% | P1 |
| Hooks | 80% | P1 |
| Components | 60% | P2 |
| Screens (E2E) | Critical flows | P1 |

## Related Code Files

### Create
- `jest.config.js` — Jest configuration
- `jest.setup.ts` — Global mocks (Supabase, AsyncStorage, SecureStore)
- `__tests__/services/` — Service unit tests (20 files)
- `__tests__/hooks/` — Hook integration tests (10 files)
- `__tests__/components/` — Component snapshot tests (5 files)
- `.maestro/` — E2E test flows (5 YAML files)

## Implementation Steps

### 1. Test Infrastructure Setup (2h) ✅
- [x] Install dependencies:
  ```bash
  npx expo install jest @testing-library/react-native @testing-library/jest-native
  npm i -D @types/jest ts-jest jest-expo
  ```
- [x] `jest.config.js`: jest-expo preset, setupFilesAfterEnv, moduleNameMapper, coverageThreshold
- [x] `jest.setup.ts`: Comprehensive mocks — Reanimated v4 manual mock, Supabase auto-mock via `lib/__mocks__/supabase.ts`, expo-secure-store, expo-haptics, expo-image-picker, expo-router, gesture-handler, async-storage, netinfo
- [x] `lib/__mocks__/supabase.ts`: Singleton mock chain pattern with getMockChain/resetMockChain
- [x] `__tests__/helpers/wrapper.tsx`: Shared QueryClientProvider wrapper for hook tests

### 2. Service Unit Tests (4h) ✅ — 64 tests
- [x] `services/children.test.ts` — 6 tests (CRUD, error handling)
- [x] `services/feeding.test.ts` — 8 tests (getByDateRange, create online+offline, delete)
- [x] `services/sleep.test.ts` — 7 tests (getLogs, create online+offline, stop, delete)
- [x] `services/diaper.test.ts` — 5 tests (getLogs, create online+offline, delete)
- [x] `services/growth.test.ts` — 4 tests (getAll, create upsert, delete)
- [x] `services/family.test.ts` — 9 tests (getFamily, members, join, generateInvite)
- [x] `services/vaccination.test.ts` — 4 tests (getSchedule, updateRecord)
- [x] `services/health.test.ts` — 7 tests (records, visits, medicines)
- [x] `services/community.test.ts` — 9 tests (questions, answers, votes, bookmarks)
- [x] `services/shoppingList.test.ts` — 5 tests (CRUD, updateItems)

**Pattern per test file:**
```typescript
describe('feedingService', () => {
  const mockSupabase = /* mock chain */;

  it('getByDateRange returns logs within range', async () => { ... });
  it('create queues offline when no network', async () => { ... });
  it('create throws on Supabase error', async () => { ... });
  it('remove deletes by id', async () => { ... });
});
```

### 3. Hook Integration Tests (4h) ✅ — 20 tests
- [x] `hooks/useChildren.test.ts` — 3 tests (auto-select first child, add, update)
- [x] `hooks/useFeedingLogs.test.ts` — 2 tests (today logs, add mutation)
- [x] `hooks/useGrowth.test.ts` — 7 tests (records query, WHO percentile pure function tests)
- [x] `hooks/useVaccination.test.ts` — 4 tests (items, overdueCount, markDone)
- [x] `hooks/useFamily.test.ts` — 4 tests (family + members, joinFamily)
- [ ] `hooks/useSleepLogs.test.ts` — TODO (lower priority)
- [ ] `hooks/useNotifications.test.ts` — TODO
- [ ] `hooks/useShoppingList.test.ts` — TODO
- [ ] `hooks/useCommunity.test.ts` — TODO
- [ ] `hooks/useHealth.test.ts` — TODO

### 4. Component Snapshot Tests (2h) ✅ — 13 tests + 5 snapshots
- [x] `components/Button.test.tsx` — 5 tests + 1 snapshot (variants, disabled, loading, press)
- [x] `components/StatCard.test.tsx` — 4 tests + 1 snapshot (with/without data, trend indicator)
- [x] `components/EmptyState.test.tsx` — 4 tests + 1 snapshot (with/without CTA)
- [x] `components/OfflineBanner.test.tsx` — 3 tests (show/hide states)
- [x] `components/SkeletonList.test.tsx` — 2 tests + 2 snapshots (default/custom rows)
- [ ] `components/ChildSwitcher.test.tsx` — TODO

### 5. E2E Tests — Maestro (4h)
- [ ] Install Maestro CLI
- [ ] `.maestro/auth-flow.yaml`:
  ```yaml
  - launchApp
  - tapOn: "Bắt đầu"
  - inputText: "0969427306"
  - tapOn: "Gửi mã"
  - inputText: "000000"
  - assertVisible: "Tạo PIN"
  ```
- [ ] `.maestro/add-feeding.yaml`: Quick feed → select type → save → verify in list
- [ ] `.maestro/sleep-timer.yaml`: Start timer → wait → stop → verify log
- [ ] `.maestro/growth-entry.yaml`: Add weight → verify chart update
- [ ] `.maestro/offline-sync.yaml`: Turn off network → add log → turn on → verify sync

## Success Criteria

- [x] `npm test` passes with 0 failures (20 suites, 97 tests)
- [ ] Coverage ≥ 80% cho services, ≥ 70% cho hooks (cần thêm hook tests)
- [ ] E2E: 5 critical flows pass trên iOS simulator (cần Maestro + device)
- [x] CI/CD có thể chạy `npm test` (Phase 5 done)

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Supabase mock complexity | Medium | Create shared mock factory |
| Flaky E2E tests | Medium | Maestro retry + wait assertions |
| Test run time > 2min | Low | Jest `--maxWorkers=50%` |

## Next Steps

→ Phase 5: CI/CD + Monitoring
