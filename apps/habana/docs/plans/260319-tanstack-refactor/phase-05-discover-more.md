# Phase 5: Discover + More — Articles, Community, AI Chat, Settings

## Priority: P2
## Status: Pending
## Effort: 3h
## Blocked by: Phase 4

## Overview

Phase cuối — các tính năng ít critical hơn nhưng vẫn cần refactor:
- **Discover**: Articles + Activities (global content, cache rất lâu)
- **More**: Profile settings, Community Q&A, AI Chat, Notifications

## Bổ sung từ gotrust-os skills

### Từ `agent/rules/docs_sync.md` (BẮT BUỘC):
- Sau Phase 5 (cuối refactor), PHẢI update tất cả docs:
  - `docs/architecture/component-library.md` — hooks API thay đổi hoàn toàn
  - `docs/architecture/data-model.md` — services layer mới
  - `docs/architecture/SRS.md` — data fetching architecture mới
- Timestamp cập nhật: `> Cập nhật: 2026-03-xx`

### Từ `agent/rules/code_quality.md`:
- Full cleanup: không còn `any` type, không `@ts-ignore`
- ESLint clean — 0 warnings
- Mọi hook có JSDoc cho params và return type

### Từ `react-native/resources/offline-first.md`:
- Community Q&A: `useInfiniteQuery` + `placeholderData: keepPreviousData`
- Articles: `staleTime: Infinity` cho individual article (nội dung không đổi)

## Screens

| Screen | File | Hook |
|--------|------|------|
| Discover Index | `(tabs)/discover/index.tsx` | `useActivities`, articles |
| Activities | `(tabs)/discover/activities.tsx` | `useActivities` |
| Profile | `(tabs)/more/profile.tsx` | `useProfile` (đã xong Phase 1) |
| Child Edit | `(tabs)/more/child-edit.tsx` | `useChildren` (đã xong Phase 2) |
| Notifications | `(tabs)/more/notifications.tsx` | `useNotifications` |
| Community | `(tabs)/more/community.tsx` | `useCommunity` |
| Ask Question | `(tabs)/more/ask-question.tsx` | `useCommunity.addQuestion` |
| Question Detail | `(tabs)/more/question-detail.tsx` | `useCommunity.getDetail` |
| AI Chat | `(tabs)/more/ai-chat.tsx` | `useAiChat` |
| Change PIN | `(tabs)/more/change-pin.tsx` | `useProfile.update` |
| More Index | `(tabs)/more/index.tsx` | Multiple hooks |

## Related Code Files

### Modify
- `apps/mobile/hooks/useActivities.ts` → TanStack Query
- `apps/mobile/hooks/useNotifications.ts` → TanStack Query
- `apps/mobile/hooks/useCommunity.ts` → TanStack Query (infinite query cho feed)
- `apps/mobile/hooks/useAiChat.ts` → TanStack Query
- `apps/mobile/hooks/usePushToken.ts` → useMutation
- Tất cả screens tương ứng

### Create
- `apps/mobile/services/activities.ts`
- `apps/mobile/services/notifications.ts`
- `apps/mobile/services/community.ts`
- `apps/mobile/services/aiChat.ts`

## Implementation Steps

### Step 1: Activities + Articles (content, cache lâu)

```typescript
// services/activities.ts
export const activityService = {
  async getByAge(ageMonths: number, devArea?: string) {
    let query = supabase.from("activities").select("*")
      .lte("age_month_min", ageMonths)
      .gte("age_month_max", ageMonths);
    if (devArea) query = query.eq("dev_area", devArea);
    const { data, error } = await query.order("sort_order");
    if (error) throw error;
    return data;
  },
};
```

Hook:

```typescript
export function useActivities(ageMonths: number, devArea?: string) {
  return useQuery({
    queryKey: queryKeys.activities.filtered({ ageMonths, devArea }),
    queryFn: () => activityService.getByAge(ageMonths, devArea),
    staleTime: 60 * 60 * 1000, // 1 giờ
  });
}
```

### Step 2: Community Q&A — useInfiniteQuery

Phù hợp cho feed phân trang:

```typescript
// services/community.ts
export const communityService = {
  async getQuestions(page: number, limit = 20) {
    const from = page * limit;
    const to = from + limit - 1;
    const { data, error, count } = await supabase
      .from("questions")
      .select("*, profiles!questions_asked_by_fkey(display_name, avatar_url)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);
    if (error) throw error;
    return { data: data ?? [], total: count ?? 0, page };
  },
};
```

Hook:

```typescript
import { useInfiniteQuery } from "@tanstack/react-query";

export function useCommunityFeed() {
  return useInfiniteQuery({
    queryKey: queryKeys.community.questions(),
    queryFn: ({ pageParam = 0 }) => communityService.getQuestions(pageParam),
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1;
      return nextPage * 20 < lastPage.total ? nextPage : undefined;
    },
    initialPageParam: 0,
  });
}
```

### Step 3: Notifications

```typescript
export function useNotifications() {
  const userId = useAuthStore((s) => s.session?.user.id);

  const query = useQuery({
    queryKey: queryKeys.notifications(userId!),
    queryFn: () => notificationService.getAll(userId!),
    enabled: !!userId,
    staleTime: 60 * 1000, // 1 phút — notifications cần tươi
  });

  const unreadCount = (query.data ?? []).filter((n) => !n.read_at).length;

  return { notifications: query.data ?? [], unreadCount, isLoading: query.isLoading };
}

export function useMarkRead() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.session?.user.id);

  return useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications(userId!) });
    },
  });
}
```

### Step 4: AI Chat

```typescript
export function useAiChatMessages(sessionId: string | null) {
  return useQuery({
    queryKey: queryKeys.aiChat.messages(sessionId!),
    queryFn: () => aiChatService.getMessages(sessionId!),
    enabled: !!sessionId,
    staleTime: 0, // Luôn fresh — chat real-time
  });
}

export function useSendMessage(sessionId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (content: string) => aiChatService.send(sessionId, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.aiChat.messages(sessionId) });
    },
  });
}
```

### Step 5: Cleanup — Xóa code thừa

Sau khi tất cả hooks đã refactored:

1. Verify không còn `useState` + `useEffect` + manual fetch pattern
2. Xóa `useCallback` imports không dùng nữa
3. Verify `offlineAware.ts` chỉ dùng cho mutations, không queries
4. Xóa `useNetworkStatus` cũ nếu đã fully thay bằng NetInfo

## Todo List

- [ ] Tạo `services/activities.ts`
- [ ] Tạo `services/notifications.ts`
- [ ] Tạo `services/community.ts`
- [ ] Tạo `services/aiChat.ts`
- [ ] Refactor `hooks/useActivities.ts` → useQuery
- [ ] Refactor `hooks/useNotifications.ts` → useQuery + mutation
- [ ] Refactor `hooks/useCommunity.ts` → useInfiniteQuery + mutations
- [ ] Refactor `hooks/useAiChat.ts` → useQuery + mutation
- [ ] Refactor `hooks/usePushToken.ts` → useMutation
- [ ] Update tất cả screens trong `(tabs)/discover/` và `(tabs)/more/`
- [ ] Cleanup: xóa dead code, unused imports
- [ ] Full regression test: chạy qua tất cả 47 screens
- [ ] Performance check: React DevTools renders count

## Success Criteria

1. Community feed paginated — scroll xuống = load thêm (infinite scroll)
2. Notifications badge hiện unread count chính xác
3. AI Chat messages load instant khi re-open session
4. Không còn raw `useState` + `useEffect` fetch pattern trong bất kỳ hook nào
5. App overall snappier — navigate giữa tabs = instant (cached data)

## Final Verification Checklist

Sau Phase 5, chạy toàn bộ:

- [ ] Fresh install flow: auth → onboarding → home → tracker → nutrition → discover → settings
- [ ] Offline test: airplane mode → add data → online → sync
- [ ] Multi-child test: switch child → data correct cho từng bé
- [ ] Memory leak check: navigate liên tục 5 phút, monitor memory
- [ ] Performance: Home screen < 1.5s, tab switch < 200ms
