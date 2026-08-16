# Phase 3: Tracker — Feeding, Sleep, Diaper, Growth, Checklist

## Priority: P1
## Status: Pending
## Effort: 4h
## Blocked by: Phase 2

## Overview

Module Tracker có 10 sub-tabs, là phần sử dụng Supabase nhiều nhất. 5 hooks chính cần refactor: `useFeedingLogs`, `useSleepLogs`, `useDiaperLogs`, `useGrowth`, `useChecklist`. Tất cả có cùng pattern lỗi: infinite re-render từ `useCallback` deps + thiếu optimistic updates.

## Bổ sung từ gotrust-os skills

### Từ `react-native/rules/perf-flatlist.md` (CRITICAL):
- **FlashList thay FlatList** cho feeding logs, sleep logs, diaper logs — tự động recycle items
- `estimatedItemSize` bắt buộc, `keyExtractor` dùng `item.id`
- `renderItem` wrap trong `useCallback` (chỉ cho FlashList)

### Từ `react-native/rules/perf-images.md` (CRITICAL):
- Recipe images, avatar dùng `expo-image` (không React Native `Image`)
- Luôn chỉ định `width`/`height` tránh layout shift
- `recyclingKey` trong lists

### Từ `react-native/rules/perf-memory.md` (HIGH):
- Mọi Supabase Realtime subscription phải cleanup
- `setInterval` cho sleep timer phải `clearInterval`

### Từ `habana/.claude/skills/habana/references/checklist-logic.md`:
- Checklist auto-generation phức tạp: feeding frequency, supplement schedule, vaccination reminders
- Cần giữ nguyên logic, chỉ wrap trong service + TanStack Query

### Từ `habana/.claude/skills/habana/rules/who-growth.md`:
- Growth chart dùng WHO LMS Z-score — pure computation, giữ nguyên

## Screens

| Screen | File | Hook Chính |
|--------|------|-----------|
| Tracker Index | `(tabs)/tracker/index.tsx` | Overview |
| Feeding | `(tabs)/tracker/feeding.tsx` | `useFeedingLogs` |
| Sleep | `(tabs)/tracker/sleep.tsx` | `useSleepLogs` |
| Diaper | `(tabs)/tracker/diaper.tsx` | `useDiaperLogs` |
| Growth | `(tabs)/tracker/growth.tsx` | `useGrowth` |
| Milestones | `(tabs)/tracker/milestones.tsx` | `useMilestones` |
| Checklist | `(tabs)/tracker/checklist.tsx` | `useChecklist` |
| Vaccines | `(tabs)/tracker/vaccines.tsx` | → Phase 4 |
| Health | `(tabs)/tracker/health.tsx` | → Phase 4 |
| Quick Feed Modal | `(modals)/quick-feed.tsx` | `useFeedingLogs.addFeeding` |
| Quick Diaper Modal | `(modals)/quick-diaper.tsx` | `useDiaperLogs.addLog` |
| Sleep Timer Modal | `(modals)/sleep-timer.tsx` | `useSleepLogs.startSleep` |

## Bugs hiện tại cần fix

### Bug 1: Infinite re-render trong `useFeedingLogs`

```typescript
// HI_N TẠI — dayStart/dayEnd tạo mới mỗi render → useCallback deps thay đổi → infinite loop
const dayStart = startOfDay(new Date()).toISOString(); // MỚI mỗi render
const fetchAll = useCallback(async () => { ... }, [childId, dayStart, dayEnd, weekStart]);
useEffect(() => { fetchAll() }, [fetchAll]); // → re-runs every render
```

**Fix:** TanStack Query tự quản lý fetch timing, không cần `useCallback` + `useEffect`.

### Bug 2: `useChecklist` dùng `today` + `dayOfWeek` trong deps

Tương tự feeding — `format(new Date(), "yyyy-MM-dd")` tạo string mới mỗi render.

### Bug 3: No optimistic updates

Toggle checklist → wait for server response → refetch all → UI update. Phải 1-2s.

## Related Code Files

### Modify
- `apps/mobile/hooks/useFeedingLogs.ts` → TanStack Query
- `apps/mobile/hooks/useSleepLogs.ts` → TanStack Query
- `apps/mobile/hooks/useDiaperLogs.ts` → TanStack Query
- `apps/mobile/hooks/useGrowth.ts` → TanStack Query
- `apps/mobile/hooks/useMilestones.ts` → TanStack Query
- `apps/mobile/hooks/useChecklist.ts` → TanStack Query + optimistic
- `apps/mobile/app/(tabs)/tracker/*.tsx` — Update imports nếu hook API thay đổi
- `apps/mobile/app/(modals)/*.tsx` — Dùng mutations

### Create
- `apps/mobile/services/feeding.ts`
- `apps/mobile/services/sleep.ts`
- `apps/mobile/services/diaper.ts`
- `apps/mobile/services/growth.ts`
- `apps/mobile/services/checklist.ts`
- `apps/mobile/services/milestones.ts`

## Implementation Steps

### Step 1: Service layer — `services/feeding.ts`

```typescript
import { supabase } from "@/lib/supabase";
import type { FeedingLog } from "@/lib/database.types";

export const feedingService = {
  async getByDate(childId: string, dateStart: string, dateEnd: string) {
    const { data, error } = await supabase
      .from("feeding_logs")
      .select("*")
      .eq("child_id", childId)
      .gte("started_at", dateStart)
      .lte("started_at", dateEnd)
      .order("started_at", { ascending: false });
    if (error) throw error;
    return data as FeedingLog[];
  },

  async create(log: Omit<FeedingLog, "id" | "created_at">) {
    const { data, error } = await supabase
      .from("feeding_logs")
      .insert(log)
      .select()
      .single();
    if (error) throw error;
    return data as FeedingLog;
  },

  async remove(id: string) {
    const { error } = await supabase
      .from("feeding_logs")
      .delete()
      .eq("id", id);
    if (error) throw error;
  },
};
```

### Step 2: Hook — `hooks/useFeedingLogs.ts`

```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import { feedingService } from "@/services/feeding";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";

export function useFeedingLogs(childId: string | null) {
  const today = format(new Date(), "yyyy-MM-dd"); // Stable per day — TanStack Query handles caching

  const todayQuery = useQuery({
    queryKey: queryKeys.feeding.today(childId!, today),
    queryFn: () => feedingService.getByDate(
      childId!,
      startOfDay(new Date()).toISOString(),
      endOfDay(new Date()).toISOString()
    ),
    enabled: !!childId,
  });

  const weekStart = format(subDays(new Date(), 6), "yyyy-MM-dd");
  const weekQuery = useQuery({
    queryKey: queryKeys.feeding.week(childId!, weekStart),
    queryFn: () => feedingService.getByDate(
      childId!,
      startOfDay(subDays(new Date(), 6)).toISOString(),
      endOfDay(new Date()).toISOString()
    ),
    enabled: !!childId,
  });

  const todayLogs = todayQuery.data ?? [];
  const weekLogs = weekQuery.data ?? [];

  // Stats computation (derived, no state needed)
  const stats = computeStats(todayLogs, weekLogs);

  return {
    todayLogs,
    weekLogs,
    stats,
    isLoading: todayQuery.isLoading,
  };
}

export function useAddFeeding(childId: string | null) {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.session?.user.id);

  return useMutation({
    mutationFn: (input: AddFeedingInput) =>
      feedingService.create({
        child_id: childId!,
        logged_by: userId!,
        ...input,
        started_at: input.started_at ?? new Date().toISOString(),
      }),
    onSuccess: () => {
      // Invalidate all feeding queries for this child
      qc.invalidateQueries({ queryKey: queryKeys.feeding.all(childId!) });
      // Also invalidate today summary
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });
}

export function useDeleteFeeding(childId: string | null) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => feedingService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.feeding.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });
}
```

### Step 3: Tương tự cho Sleep, Diaper, Growth, Milestones

Pattern giống nhau:
1. Service: pure async functions, throw on error
2. Query hook: `useQuery` với `queryKeys.xxx(childId)`
3. Mutation hooks: `useMutation` + `invalidateQueries`

### Step 4: Checklist — Optimistic updates

Checklist cần optimistic vì toggle phải instant:

```typescript
export function useToggleChecklist(childId: string, date: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, completed }: { taskId: string; completed: boolean }) => {
      if (completed) {
        await supabase.from("checklist_completions").upsert({
          task_id: taskId, child_id: childId, date,
          completed: true, completed_at: new Date().toISOString(),
        }, { onConflict: "task_id,child_id,date" });
      } else {
        await supabase.from("checklist_completions").delete()
          .eq("task_id", taskId).eq("child_id", childId).eq("date", date);
      }
    },
    // Optimistic update
    onMutate: async ({ taskId, completed }) => {
      await qc.cancelQueries({ queryKey: queryKeys.checklist.tasks(childId, date) });
      const prev = qc.getQueryData(queryKeys.checklist.tasks(childId, date));

      qc.setQueryData(queryKeys.checklist.tasks(childId, date), (old: ChecklistItem[]) =>
        old?.map((t) =>
          t.id === taskId
            ? { ...t, completion: completed ? { completed: true, completed_at: new Date().toISOString() } : undefined }
            : t
        )
      );

      return { prev };
    },
    onError: (_err, _vars, context) => {
      // Rollback on error
      if (context?.prev) {
        qc.setQueryData(queryKeys.checklist.tasks(childId, date), context.prev);
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.checklist.tasks(childId, date) });
    },
  });
}
```

### Step 5: Integrate offline mutations

Cho feeding/diaper (quick actions thường dùng offline):

```typescript
// services/feeding.ts
async create(log: CreateFeedingInput) {
  const { data, error, queued } = await offlineInsert("feeding_logs", log);
  if (queued) return { ...log, id: `temp-${Date.now()}` } as FeedingLog;
  if (error) throw error;
  return data as FeedingLog;
},
```

### Step 6: Update modal screens

- `quick-feed.tsx`: `useAddFeeding(childId).mutateAsync(input)`
- `quick-diaper.tsx`: tương tự
- `sleep-timer.tsx`: `useStartSleep` / `useEndSleep` mutations
- Dismiss modal + show toast on success

## Todo List

- [ ] Tạo `services/feeding.ts`
- [ ] Tạo `services/sleep.ts`
- [ ] Tạo `services/diaper.ts`
- [ ] Tạo `services/growth.ts`
- [ ] Tạo `services/checklist.ts`
- [ ] Tạo `services/milestones.ts`
- [ ] Refactor `hooks/useFeedingLogs.ts` → useQuery + useMutation (FIX infinite re-render)
- [ ] Refactor `hooks/useSleepLogs.ts` → useQuery + useMutation
- [ ] Refactor `hooks/useDiaperLogs.ts` → useQuery + useMutation
- [ ] Refactor `hooks/useGrowth.ts` → useQuery + useMutation
- [ ] Refactor `hooks/useMilestones.ts` → useQuery
- [ ] Refactor `hooks/useChecklist.ts` → useQuery + optimistic mutation
- [ ] Update tracker screens: feeding, sleep, diaper, growth, milestones, checklist
- [ ] Update modal screens: quick-feed, quick-diaper, sleep-timer
- [ ] Test: thêm feeding log → list cập nhật, navigate away + back → cached
- [ ] Test: toggle checklist → instant UI update (optimistic)
- [ ] Test: offline → add feeding → come online → auto sync

## Success Criteria

1. **Không infinite re-render** — verified qua React DevTools / console log count
2. Tracker screens load từ cache khi quay lại (< 100ms)
3. Checklist toggle instant (optimistic update)
4. Quick action modals hoạt động offline (queued + synced)
5. Summary tự update khi feeding/diaper/sleep data thay đổi

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Offline mutation conflict khi sync | Medium | Supabase upsert với onConflict xử lý duplicate |
| Optimistic update rollback UX | Low | Toast "Đồng bộ thất bại" + auto-revert |
| Query key hierarchy sai gây cache miss | Low | Unit test query key factory |

## Next Steps

→ Phase 4: Nutrition + Health
