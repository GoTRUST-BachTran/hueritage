# Phase 1: Auth + Onboarding (10 screens)

## Priority: P1
## Status: Pending
## Effort: 2.5h
## Blocked by: Phase 0

## Overview

Refactor auth flow (6 screens) + onboarding flow (4 screens). Auth screens ít data fetching, chủ yếu mutations. Onboarding cần tạo family + child → dùng `useMutation`.

## Bổ sung từ gotrust-os skills

### Từ `expo-supabase` skill:
- Phone OTP: `supabase.auth.signInWithOtp({ phone })` → `verifyOtp({ phone, token, type: "sms" })`
- PIN: Hash với SHA256 trước khi lưu SecureStore (KHÔNG lưu plaintext)
- Session guard dùng Expo Router `useSegments()` + `useRootNavigationState()`

### Từ `habana/.claude/skills/habana/rules/data-privacy.md`:
- PIN hash lưu SecureStore local, KHÔNG push lên Supabase `profiles.pin_hash`
- Session cleanup khi logout: clear SecureStore + queryClient.clear()

### Từ `react-native/resources/expo-router.md`:
- Auth redirect pattern: check session trong `_layout.tsx`, redirect sang `(auth)` group
- `router.replace()` thay `router.push()` cho auth flow (không back được)

## Screens

| Group | Screen | File | Data Operations |
|-------|--------|------|----------------|
| Auth | intro | `(auth)/intro.tsx` | Không có API call |
| Auth | welcome | `(auth)/welcome.tsx` | Không có API call |
| Auth | phone | `(auth)/phone.tsx` | `supabase.auth.signInWithOtp()` |
| Auth | profile-setup | `(auth)/profile-setup.tsx` | Insert `profiles` |
| Auth | change-pin | `(auth)/change-pin.tsx` | Update `profiles.pin_hash` |
| Onboarding | family | `(onboarding)/family.tsx` | Insert `families` + `family_members` |
| Onboarding | add-child | `(onboarding)/add-child.tsx` | Insert `children` |
| Onboarding | routine-setup | `(onboarding)/routine-setup.tsx` | Update `preferences` store |

## Related Code Files

### Modify
- `apps/mobile/app/(auth)/phone.tsx` — Không thay đổi lớn, auth calls giữ nguyên
- `apps/mobile/app/(auth)/profile-setup.tsx` — Dùng `useMutation` cho profile insert
- `apps/mobile/app/(auth)/change-pin.tsx` — `useMutation` cho pin update
- `apps/mobile/app/(onboarding)/family.tsx` — `useMutation` cho family creation/join
- `apps/mobile/app/(onboarding)/add-child.tsx` — `useMutation` cho child creation

### Create
- `apps/mobile/services/profile.ts` — Profile CRUD
- `apps/mobile/services/family.ts` — Family + member operations
- `apps/mobile/services/children.ts` — Children CRUD

## Implementation Steps

### Step 1: Tạo `services/profile.ts`

```typescript
import { supabase } from "@/lib/supabase";

export const profileService = {
  async get(userId: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) throw error;
    return data;
  },

  async create(profile: { id: string; display_name: string; role_label?: string }) {
    const { data, error } = await supabase
      .from("profiles")
      .insert(profile)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(userId: string, updates: Record<string, unknown>) {
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
```

### Step 2: Tạo `services/family.ts`

```typescript
// Pure async functions, throw on error
export const familyService = {
  async getMyFamily(userId: string) { ... },
  async getMembers(familyId: string) { ... },
  async create(name: string, userId: string) { ... },
  async join(inviteCode: string, userId: string) { ... },
  async generateInviteCode(familyId: string) { ... },
  async removeMember(memberId: string) { ... },
};
```

### Step 3: Tạo `services/children.ts`

```typescript
export const childrenService = {
  async getByFamily(familyId: string) { ... },
  async create(child: CreateChildInput) { ... },
  async update(childId: string, updates: Partial<Child>) { ... },
  async remove(childId: string) { ... },
};
```

### Step 4: Tạo hooks TanStack Query cho profile/family/children

```typescript
// hooks/useProfile.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { profileService } from "@/services/profile";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";

export function useProfile() {
  const userId = useAuthStore((s) => s.session?.user.id);

  const query = useQuery({
    queryKey: queryKeys.profile(userId!),
    queryFn: () => profileService.get(userId!),
    enabled: !!userId,
  });

  return { profile: query.data ?? null, isLoading: query.isLoading };
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.session?.user.id);

  return useMutation({
    mutationFn: (updates: Record<string, unknown>) =>
      profileService.update(userId!, updates),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.profile(userId!) });
    },
  });
}
```

### Step 5: Refactor onboarding screens

- `family.tsx`: Thay trực tiếp supabase calls bằng `useMutation` + `familyService`
- `add-child.tsx`: Tương tự, `useMutation` + `childrenService`
- Sau mutation thành công → `invalidateQueries` + `router.push()` sang screen tiếp

### Step 6: Verify auth flow end-to-end

1. Fresh install → intro → welcome → phone OTP → profile setup → family → add child → home
2. Kill app → reopen → auto-login (session restored)
3. Logout → login lại

## Todo List

- [ ] Tạo `services/profile.ts`
- [ ] Tạo `services/family.ts`
- [ ] Tạo `services/children.ts`
- [ ] Refactor `hooks/useProfile.ts` → TanStack Query
- [ ] Refactor `hooks/useFamily.ts` → TanStack Query
- [ ] Refactor `hooks/useChildren.ts` → TanStack Query
- [ ] Refactor `(auth)/profile-setup.tsx` → dùng `useMutation`
- [ ] Refactor `(onboarding)/family.tsx` → dùng `useMutation`
- [ ] Refactor `(onboarding)/add-child.tsx` → dùng `useMutation`
- [ ] Test auth flow end-to-end trên device

## Success Criteria

1. Auth flow hoạt động trơn tru: OTP → profile → family → child → home
2. Không có raw `supabase.from()` call trong screens
3. Profile/Family/Children data cached — navigate away + back không re-fetch
4. Mutation errors hiển thị toast thay vì silent fail

## Next Steps

→ Phase 2: Home + Family + Children (main app entry)
