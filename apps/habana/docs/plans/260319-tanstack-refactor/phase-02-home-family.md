# Phase 2: Home + Family + Children

## Priority: P1
## Status: Pending
## Effort: 2.5h
## Blocked by: Phase 1

## Overview

Home screen là entry point chính — hiện tại waterfall 10+ round-trips. Refactor để dùng parallel queries với TanStack Query `useQueries` hoặc multiple `useQuery` (tự động parallel).

## Screens

| Screen | File | Hooks Hiện Tại |
|--------|------|----------------|
| Home | `(tabs)/home/index.tsx` | `useFamily`, `useChildren`, `useTodaySummary`, `useChecklist` |
| Child Switcher | `components/shared/ChildSwitcher.tsx` | `useChildren` |

## Vấn đề hiện tại (Waterfall)

```
useFamily() → 3 sequential queries (member → family → members+profiles)
  └→ useChildren() → 1 query (depends on family.id)
    └→ useTodaySummary() → aggregated queries (depends on childId)
    └→ useChecklist() → 3 queries (depends on childId)
```

**Total: ~7 round-trips tuần tự, ~2-4 giây trên mạng chậm**

## Architecture Mới

```
useFamily()      ─┐
useChildren()    ─┤ parallel (enabled khi có session)
useProfile()     ─┘
       ↓ family.id + activeChildId ready
useTodaySummary(childId) ─┐
useChecklist(childId)     ─┤ parallel (enabled khi có childId)
                           ─┘
```

**Total: 2 round-trips (2 tầng parallel), ~0.5-1 giây**

## Related Code Files

### Modify
- `apps/mobile/app/(tabs)/home/index.tsx` — Dùng refactored hooks
- `apps/mobile/hooks/useFamily.ts` — TanStack Query (đã refactor Phase 1)
- `apps/mobile/hooks/useChildren.ts` — TanStack Query (đã refactor Phase 1)
- `apps/mobile/hooks/useTodaySummary.ts` — TanStack Query
- `apps/mobile/hooks/useChildAge.ts` — Giữ nguyên (pure computation, không fetch)
- `apps/mobile/hooks/useTimeOfDay.ts` — Giữ nguyên (pure computation)
- `apps/mobile/components/shared/ChildSwitcher.tsx` — Dùng refactored `useChildren`
- `apps/mobile/stores/child.ts` — Simplify, chỉ giữ `activeChildId`

### Create
- `apps/mobile/services/summary.ts` — Today's summary aggregation

## Implementation Steps

### Step 1: Simplify `stores/child.ts`

Hiện tại store chứa cả `children[]` lẫn `activeChildId`. Với TanStack Query, `children[]` nằm trong cache → store chỉ cần `activeChildId`:

```typescript
interface ChildState {
  activeChildId: string | null;
  setActiveChild: (id: string) => void;
}
```

### Step 2: Refactor `useChildren` hook

```typescript
export function useChildren() {
  const { family } = useFamily(); // Đã refactored Phase 1
  const { activeChildId, setActiveChild } = useChildStore();

  const query = useQuery({
    queryKey: queryKeys.children.all(family?.id ?? ""),
    queryFn: () => childrenService.getByFamily(family!.id),
    enabled: !!family?.id,
  });

  const children = query.data ?? [];
  const activeChild = children.find((c) => c.id === activeChildId) ?? children[0];

  // Auto-select first child if none selected
  useEffect(() => {
    if (!activeChildId && children.length > 0) {
      setActiveChild(children[0].id);
    }
  }, [children, activeChildId]);

  return { children, activeChild, activeChildId, setActiveChild, isLoading: query.isLoading };
}
```

### Step 3: Fix useFamily — Single query thay 3 sequential

Optimize bằng 1 query với join thay vì 3 queries tuần tự:

```typescript
// services/family.ts
async getMyFamilyWithMembers(userId: string) {
  // 1 query: family_members → join families
  const { data, error } = await supabase
    .from("family_members")
    .select("family_id, role, families(id, name, invite_code)")
    .eq("user_id", userId)
    .limit(1)
    .single();

  if (error || !data) return null;

  // 2nd query: all members (parallel không được vì cần family_id)
  const { data: members } = await supabase
    .from("family_members")
    .select("*, profiles(*)")
    .eq("family_id", data.family_id)
    .order("joined_at");

  return {
    family: data.families as Family,
    members: (members ?? []) as FamilyMember[],
  };
}
```

Hook:

```typescript
export function useFamily() {
  const userId = useAuthStore((s) => s.session?.user.id);

  const query = useQuery({
    queryKey: queryKeys.family.all,
    queryFn: () => familyService.getMyFamilyWithMembers(userId!),
    enabled: !!userId,
  });

  return {
    family: query.data?.family ?? null,
    members: query.data?.members ?? [],
    isLoading: query.isLoading,
  };
}
```

### Step 4: Tạo `services/summary.ts` + refactor `useTodaySummary`

```typescript
// services/summary.ts
export const summaryService = {
  async getTodaySummary(childId: string, date: string) {
    const dayStart = `${date}T00:00:00`;
    const dayEnd = `${date}T23:59:59`;

    // Parallel queries cho tất cả tracking types
    const [feeding, sleep, diaper, supplements] = await Promise.all([
      supabase.from("feeding_logs").select("*", { count: "exact" })
        .eq("child_id", childId).gte("started_at", dayStart).lte("started_at", dayEnd),
      supabase.from("sleep_logs").select("*")
        .eq("child_id", childId).gte("started_at", dayStart).lte("started_at", dayEnd),
      supabase.from("diaper_logs").select("*", { count: "exact" })
        .eq("child_id", childId).gte("logged_at", dayStart).lte("logged_at", dayEnd),
      supabase.from("supplement_logs").select("*")
        .eq("child_id", childId).eq("date", date),
    ]);

    return {
      feedingCount: feeding.count ?? 0,
      sleepLogs: sleep.data ?? [],
      diaperCount: diaper.count ?? 0,
      supplementsDone: (supplements.data ?? []).filter(s => s.status === "taken").length,
      supplementsTotal: (supplements.data ?? []).length,
    };
  },
};
```

Hook:

```typescript
export function useTodaySummary(childId: string | null) {
  const today = format(new Date(), "yyyy-MM-dd"); // Stable per day

  return useQuery({
    queryKey: queryKeys.todaySummary(childId!, today),
    queryFn: () => summaryService.getTodaySummary(childId!, today),
    enabled: !!childId,
    staleTime: 2 * 60 * 1000, // 2 phút — summary thay đổi thường xuyên hơn
  });
}
```

### Step 5: Update Home screen

- Xóa manual loading states
- Dùng `isLoading` từ hooks
- Skeleton loading khi `isLoading`
- Data available ngay khi cached (stale-while-revalidate)

## Todo List

- [ ] Simplify `stores/child.ts` — chỉ giữ `activeChildId`
- [ ] Optimize `services/family.ts` — 1 join query thay 3 sequential
- [ ] Refactor `hooks/useFamily.ts` → `useQuery`
- [ ] Refactor `hooks/useChildren.ts` → `useQuery`
- [ ] Tạo `services/summary.ts`
- [ ] Refactor `hooks/useTodaySummary.ts` → `useQuery` + parallel sub-queries
- [ ] Update `(tabs)/home/index.tsx` — dùng refactored hooks
- [ ] Update `ChildSwitcher.tsx` — dùng refactored `useChildren`
- [ ] Test: navigate giữa tabs, verify data cached, không re-fetch

## Success Criteria

1. Home screen load trong < 1.5s (từ 3-4s hiện tại)
2. Switch tabs rồi quay lại Home → data hiện ngay (từ cache)
3. Switch child → data của child mới load, child cũ vẫn cached
4. ChildSwitcher hoạt động mượt

## Next Steps

→ Phase 3: Tracker (Feeding, Sleep, Diaper, Growth, Checklist)
