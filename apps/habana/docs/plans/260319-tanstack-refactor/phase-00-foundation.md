# Phase 0: Foundation — QueryClient, SecureStore Auth, Network, Cache Persistence

## Priority: P1 (Critical — blocks all other phases)
## Status: Pending
## Effort: 4h

## Overview

Thiết lập nền tảng cho toàn bộ refactor. Bổ sung quan trọng từ gotrust-os skills:
- **SecureStoreAdapter** cho Supabase auth tokens (thay AsyncStorage — bảo mật hơn)
- **AppState-aware token refresh** (stop refresh khi backgrounded)
- **Query cache persistence** (persist cache → app restart không cần re-fetch)
- **NetInfo event-driven** (thay polling 30s)

## Key Insights (từ gotrust-os skills)

### Từ `expo-supabase` skill:
1. Supabase auth tokens PHẢI dùng SecureStore (encrypted, device-level) thay AsyncStorage (plaintext)
2. AppState listener phải start/stop auto-refresh để tránh token refresh khi background
3. TanStack Query + Supabase pattern: `enabled: !!userId` guard, query keys as tuple

### Từ `react-native` skill:
4. Offline-first Level 1 = TanStack Query cache persistence + AsyncStorage persister
5. Memory leak: mọi subscription cần cleanup — hiện tại `_layout.tsx` thiếu cleanup cho AppState listener

### Từ `supabase-postgres-best-practices`:
6. RLS functions (`is_my_child`, `is_my_family`) nên có index trên `family_members(user_id)` — tách migration riêng

## Related Code Files

### Modify
- `apps/mobile/lib/supabase.ts` — SecureStoreAdapter + AppState refresh
- `apps/mobile/app/_layout.tsx` — QueryClientProvider, PersistQueryClientProvider, fix auth
- `apps/mobile/stores/auth.ts` — Simplify, chỉ dùng `onAuthStateChange`
- `apps/mobile/hooks/useNetworkStatus.ts` — NetInfo event-driven
- `apps/mobile/lib/offlineAware.ts` — Integrate `queryClient.invalidateQueries` sau sync
- `apps/mobile/stores/offlineQueue.ts` — processQueue → invalidate queries

### Create
- `apps/mobile/lib/queryClient.ts` — QueryClient config + onlineManager + persister
- `apps/mobile/lib/queryKeys.ts` — Centralized query key factory
- `apps/mobile/services/` — Directory cho service layer

### Delete
- Không xóa file nào

## Implementation Steps

### Step 1: Cài dependencies

```bash
cd apps/mobile
npx expo install @react-native-community/netinfo
npm install @tanstack/query-async-storage-persister @tanstack/react-query-persist-client
```

### Step 2: Refactor `lib/supabase.ts` — SecureStore Auth

**Tham khảo**: `gotrust-os/.claude/skills/expo-supabase/SKILL.md` section "Supabase Client Setup"

```typescript
import "react-native-url-polyfill/auto";
import * as SecureStore from "expo-secure-store";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

// SecureStore adapter — encrypted storage cho auth tokens
const SecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: SecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// AppState-aware token refresh: stop khi backgrounded, start khi foreground
// Tham khảo: expo-supabase skill - "AppState listener for token refresh"
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
```

**Lý do thay đổi**: AsyncStorage lưu plaintext → bất kỳ app nào root device đều đọc được. SecureStore dùng Keychain (iOS) / Keystore (Android) = encrypted.

### Step 3: Tạo `lib/queryClient.ts` — QueryClient + OnlineManager + Persister

```typescript
import { QueryClient } from "@tanstack/react-query";
import { onlineManager } from "@tanstack/react-query";
import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";

// Sync TanStack Query online status với NetInfo (event-driven, không polling)
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  });
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,      // 5 phút — baby data thay đổi không quá nhanh
      gcTime: 30 * 60 * 1000,         // 30 phút garbage collection
      retry: 2,                        // Retry 2 lần khi fail
      refetchOnWindowFocus: false,     // Mobile không có "window focus"
      refetchOnReconnect: true,        // Refetch khi online lại
    },
    mutations: {
      retry: 1,
    },
  },
});

// Cache persistence — app restart không cần re-fetch tất cả
// Tham khảo: react-native skill "offline-first.md" Level 1
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "habana-query-cache",
  throttleTime: 1000, // Persist mỗi 1s max (tránh battery drain)
});
```

### Step 4: Tạo `lib/queryKeys.ts`

```typescript
// Hierarchical query key factory
// Pattern: [domain, ...scope, ...filters]
// Invalidation: invalidate ["feeding"] → tất cả feeding queries
// Specific: invalidate ["feeding", childId, "day", "2026-03-19"] → chỉ hôm nay

export const queryKeys = {
  // Auth & Profile
  profile: (userId: string) => ["profile", userId] as const,

  // Family
  family: {
    all: ["family"] as const,
    detail: (familyId: string) => ["family", familyId] as const,
    members: (familyId: string) => ["family", familyId, "members"] as const,
  },

  // Children
  children: {
    all: (familyId: string) => ["children", familyId] as const,
    detail: (childId: string) => ["children", "detail", childId] as const,
  },

  // Tracking — pattern: [domain, childId, ...filters]
  feeding: {
    all: (childId: string) => ["feeding", childId] as const,
    today: (childId: string, date: string) => ["feeding", childId, "day", date] as const,
    week: (childId: string, weekStart: string) => ["feeding", childId, "week", weekStart] as const,
  },

  sleep: {
    all: (childId: string) => ["sleep", childId] as const,
    today: (childId: string, date: string) => ["sleep", childId, "day", date] as const,
  },

  diaper: {
    all: (childId: string) => ["diaper", childId] as const,
    today: (childId: string, date: string) => ["diaper", childId, "day", date] as const,
  },

  growth: (childId: string) => ["growth", childId] as const,

  checklist: {
    tasks: (childId: string, date: string) => ["checklist", childId, date] as const,
    streak: (childId: string) => ["checklist", "streak", childId] as const,
  },

  milestones: (childId: string) => ["milestones", childId] as const,
  vaccination: (childId: string) => ["vaccination", childId] as const,

  supplements: {
    presets: ["supplements", "presets"] as const,
    child: (childId: string) => ["supplements", childId] as const,
    logs: (childId: string, date: string) => ["supplements", childId, "logs", date] as const,
  },

  health: {
    records: (childId: string) => ["health", childId] as const,
    doctors: (childId: string) => ["health", childId, "doctors"] as const,
    medicines: (childId: string) => ["health", childId, "medicines"] as const,
  },

  foodIntro: (childId: string) => ["food-intro", childId] as const,

  // Content (global, staleTime dài)
  recipes: {
    all: ["recipes"] as const,
    filtered: (filters: Record<string, unknown>) => ["recipes", filters] as const,
  },
  activities: {
    all: ["activities"] as const,
    filtered: (filters: Record<string, unknown>) => ["activities", filters] as const,
  },
  articles: {
    all: ["articles"] as const,
    detail: (id: string) => ["articles", id] as const,
  },

  // Community
  community: {
    questions: (filters?: Record<string, unknown>) => ["community", "questions", filters] as const,
    detail: (id: string) => ["community", id] as const,
  },

  // AI
  aiChat: {
    sessions: (userId: string) => ["ai-chat", userId] as const,
    messages: (sessionId: string) => ["ai-chat", "messages", sessionId] as const,
  },

  // System
  notifications: (userId: string) => ["notifications", userId] as const,
  shoppingList: (familyId: string) => ["shopping", familyId] as const,
  todaySummary: (childId: string, date: string) => ["summary", childId, date] as const,
} as const;
```

### Step 5: Refactor `_layout.tsx` — PersistQueryClientProvider + Fix auth

```tsx
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { queryClient, asyncStoragePersister } from "@/lib/queryClient";

// Fix auth: BỎ getSession() race condition
// Chỉ dùng onAuthStateChange (Supabase v2.x khuyến nghị)
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      setSession(session);
      if (isLoading) setLoading(false); // Chỉ set 1 lần
    }
  );
  return () => subscription.unsubscribe();
}, []);

// Wrap app:
return (
  <PersistQueryClientProvider
    client={queryClient}
    persistOptions={{ persister: asyncStoragePersister }}
  >
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <StatusBar style="dark" />
        <OfflineBanner />
        <Stack screenOptions={{ headerShown: false }}>
          ...
        </Stack>
        <ToastContainer />
      </ErrorBoundary>
    </GestureHandlerRootView>
  </PersistQueryClientProvider>
);
```

### Step 6: Refactor `useNetworkStatus.ts` — NetInfo event-driven

```typescript
import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Event-driven — KHÔNG polling mỗi 30s nữa
    // Cleanup tự động qua return (memory leak prevention — react-native skill)
    return NetInfo.addEventListener((state) => {
      setIsOnline(!!state.isConnected);
    });
  }, []);

  return { isOnline };
}
```

### Step 7: Integrate offline queue → query invalidation

```typescript
// stores/offlineQueue.ts — trong processQueue, sau khi operation thành công:
import { queryClient } from "@/lib/queryClient";

// Sau mỗi thành công trong loop:
if (!result.error) {
  // Invalidate queries liên quan đến table đã sync
  queryClient.invalidateQueries({ queryKey: [op.table] });
  // Cũng invalidate summary vì feeding/sleep/diaper thay đổi summary
  if (["feeding_logs", "sleep_logs", "diaper_logs", "supplement_logs"].includes(op.table)) {
    queryClient.invalidateQueries({ queryKey: ["summary"] });
  }
}
```

### Step 8: Tạo `services/` directory + pattern mẫu

```bash
mkdir -p apps/mobile/services
```

Service pattern (template cho tất cả phases sau):

```typescript
// services/_template.ts
// PATTERN: Pure async functions, throw on error, return typed data
// - Không import React
// - Không dùng hooks
// - Dễ unit test
// - Mọi error throw (không return { data, error })

import { supabase } from "@/lib/supabase";

export const xxxService = {
  async getAll(childId: string) {
    const { data, error } = await supabase
      .from("xxx")
      .select("*")
      .eq("child_id", childId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async create(input: CreateXxxInput) {
    const { data, error } = await supabase
      .from("xxx")
      .insert(input)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Xxx>) {
    const { data, error } = await supabase
      .from("xxx")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string) {
    const { error } = await supabase
      .from("xxx")
      .delete()
      .eq("id", id);
    if (error) throw error;
  },
};
```

## Todo List

- [ ] Cài `@react-native-community/netinfo`, `@tanstack/query-async-storage-persister`, `@tanstack/react-query-persist-client`
- [ ] Refactor `lib/supabase.ts` → SecureStoreAdapter + AppState-aware refresh
- [ ] Tạo `lib/queryClient.ts` (QueryClient + onlineManager + asyncStoragePersister)
- [ ] Tạo `lib/queryKeys.ts` (query key factory)
- [ ] Refactor `_layout.tsx` → `PersistQueryClientProvider` + fix auth race
- [ ] Refactor `useNetworkStatus.ts` → NetInfo event-driven (với cleanup)
- [ ] Integrate `offlineQueue.processQueue` → `queryClient.invalidateQueries`
- [ ] Tạo `services/` directory
- [ ] Verify app khởi động bình thường, auth flow hoạt động
- [ ] Verify cache persistence: kill app → reopen → data từ cache hiện ngay

## Success Criteria

1. App wrap trong `PersistQueryClientProvider` — query cache persist qua app restart
2. Auth tokens trong SecureStore (encrypted) — không còn AsyncStorage plaintext
3. Token refresh pause khi app backgrounded — không gọi network thừa
4. Auth race condition fix — `onAuthStateChange` là nguồn duy nhất
5. Network status event-driven — không polling mỗi 30s
6. Offline queue sync → auto invalidate cached queries
7. Không memory leak — mọi subscription có cleanup

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| SecureStore size limit (2KB/item) | Low | Auth tokens < 2KB, chỉ dùng cho auth |
| AsyncStorage persister slow với cache lớn | Low | throttleTime 1s + gcTime 30 phút limit |
| NetInfo false positive trên emulator | Low | Test trên real device |
| Auth state change fire nhiều lần | Medium | Guard `isLoading` check trước set |

## Tham khảo skills

- `gotrust-os/.claude/skills/expo-supabase/SKILL.md` — SecureStore auth, AppState refresh
- `gotrust-os/.claude/skills/react-native/resources/offline-first.md` — Level 1 cache persistence
- `gotrust-os/.claude/skills/react-native/resources/native-apis.md` — SecureStore, AppState patterns
- `gotrust-os/.claude/skills/react-native/rules/perf-memory.md` — Subscription cleanup

## Next Steps

→ Phase 1: Auth + Onboarding screens
