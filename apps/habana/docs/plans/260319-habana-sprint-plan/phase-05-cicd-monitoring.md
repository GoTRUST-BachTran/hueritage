# Phase 5: CI/CD + Error Tracking + Analytics

## Overview

| Thuộc tính | Giá trị |
|------------|---------|
| Priority | P1 |
| Effort | 10h |
| Status | **Partially Done** |
| Blocker | Sentry project + GitHub Secrets cần account setup |

Setup automated pipeline: lint → type check → test → build → deploy. Thêm Sentry error tracking và analytics. Hiện tại: 0 CI/CD, manual builds only.

## Key Insights

- EAS config đã sẵn sàng (eas.json với 3 channels)
- Tham khảo gotrust-os DMS Mobile workflow: `.github/workflows/dms-mobile-eas.yml`
- Expo account: boytech (đã cấu hình)
- OTA updates: expo-updates đã enable trong app.json

## Implementation Steps

### 1. GitHub Actions Workflow (3h) ✅
- [x] `.github/workflows/mobile-ci.yml` (created):
  ```yaml
  name: HaBaNa CI
  on:
    push:
      branches: [main, develop]
      paths: ['apps/mobile/**']
    pull_request:
      branches: [main]

  jobs:
    lint-test:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4
        - uses: actions/setup-node@v4
          with: { node-version: 20 }
        - run: cd apps/mobile && npm ci
        - run: cd apps/mobile && npx tsc --noEmit
        - run: cd apps/mobile && npm test -- --coverage
        - uses: codecov/codecov-action@v4

    build-preview:
      needs: lint-test
      if: github.ref == 'refs/heads/develop'
      runs-on: ubuntu-latest
      steps:
        - uses: expo/expo-github-action@v8
          with:
            eas-version: latest
            token: ${{ secrets.EXPO_TOKEN }}
        - run: cd apps/mobile && eas build --platform all --profile preview --non-interactive

    build-production:
      needs: lint-test
      if: github.ref == 'refs/heads/main'
      runs-on: ubuntu-latest
      steps:
        - uses: expo/expo-github-action@v8
          with:
            eas-version: latest
            token: ${{ secrets.EXPO_TOKEN }}
        - run: cd apps/mobile && eas build --platform all --profile production --non-interactive
  ```

- [x] OTA update job included in mobile-ci.yml (eas-update job on develop push):
  ```yaml
  name: HaBaNa OTA Update
  on:
    workflow_dispatch:
      inputs:
        channel: { type: choice, options: [preview, production] }
  jobs:
    update:
      runs-on: ubuntu-latest
      steps:
        - run: cd apps/mobile && eas update --channel ${{ inputs.channel }} --non-interactive
  ```

### 2. GitHub Secrets (0.5h)
- [ ] `EXPO_TOKEN` — Expo access token (boytech account)
- [ ] `SENTRY_DSN` — Sentry DSN (sau khi setup)
- [ ] `SENTRY_AUTH_TOKEN` — Sentry sourcemap upload

### 3. Sentry Error Tracking (3h) — Code stub done, project setup pending
- [ ] Install: `npx expo install @sentry/react-native` (khi có Sentry project)
- [ ] Create Sentry project (habana-mobile, React Native platform)
- [x] `lib/sentry.ts` (stub created — console.log in dev, ready for real Sentry SDK):
  ```typescript
  import * as Sentry from '@sentry/react-native';
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    environment: __DEV__ ? 'development' : 'production',
    tracesSampleRate: 0.2,
    enableAutoPerformanceTracing: true,
  });
  ```
- [ ] Wrap root layout: `Sentry.wrap(RootLayout)`
- [ ] Add to ErrorBoundary: `Sentry.captureException(error)`
- [ ] Sourcemap upload in CI: `npx sentry-expo-upload-sourcemaps`
- [ ] Custom breadcrumbs: Navigation events, API calls, offline sync

### 4. Analytics — Expo Insights (2h) ✅
- [x] `lib/analytics.ts` created with 25 typed event names
- [x] Enable Expo Insights (built-in, free tier)
  - Screen views (auto-tracked by Expo Router)
  - User sessions
  - Crash reports
- [x] Custom events (typed TrackingEvent union — 25 events):
- [x] Track key events:
  - `feeding_logged`, `sleep_logged`, `diaper_logged`
  - `growth_recorded`, `vaccine_marked`
  - `ai_chat_sent`, `question_asked`
  - `child_added`, `family_joined`
  - `offline_sync_completed`

### 5. Performance Monitoring (1.5h)
- [ ] Sentry Performance: Transaction traces cho
  - App startup (cold/warm)
  - Screen navigation
  - API calls (Supabase queries)
  - Offline sync batch
- [ ] Custom spans:
  ```typescript
  const transaction = Sentry.startTransaction({ name: 'sync_offline_queue' });
  await processQueue();
  transaction.finish();
  ```
- [ ] Alert rules: App startup > 5s, API call > 3s

## Success Criteria

- [ ] Push to `develop` → auto lint + test + preview build
- [ ] Push to `main` → auto lint + test + production build
- [ ] OTA update workflow works (manual trigger)
- [ ] Sentry captures errors with sourcemaps
- [ ] Analytics tracks key user events
- [ ] Performance: App startup < 3s monitored

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| EAS build queue time | Medium | Queue during off-peak, cache node_modules |
| Sentry bundle size increase | Low | ~200KB, negligible for mobile |
| Analytics privacy concern | Medium | No PII logged, only event names + counts |

## Next Steps

→ Phase 6: Production Deploy
