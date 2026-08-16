# Skills Reference — Áp dụng từ gotrust-os cho HaBaNa

> Mapping giữa gotrust-os skills/rules và các phases của plan này.
> Dùng file này để tra cứu nhanh khi implement.

## Expo + Supabase Patterns

**Source:** `gotrust-os/.claude/skills/expo-supabase/SKILL.md`

| Pattern | Áp dụng Phase | Ghi chú |
|---------|---------------|---------|
| SecureStoreAdapter cho auth | Phase 0 | Thay AsyncStorage plaintext |
| AppState start/stop auto-refresh | Phase 0 | Pause khi backgrounded |
| TanStack Query + Supabase hooks | Phase 0-5 | `useQuery` với `enabled` guard |
| Optimistic mutations + rollback | Phase 3 | Checklist toggle |
| Realtime postgres_changes | Sau refactor | Chưa implement phase này |
| Storage upload from picker | Sau refactor | Avatar, recipe photos |
| Edge Functions call | Sau refactor | AI chat |

## React Native Performance

**Source:** `gotrust-os/.claude/skills/react-native/`

| Rule | File | Impact | Áp dụng Phase |
|------|------|--------|---------------|
| FlashList thay FlatList | `rules/perf-flatlist.md` | CRITICAL | Phase 3-5 |
| expo-image thay Image | `rules/perf-images.md` | CRITICAL | Phase 3-5 |
| Subscription cleanup | `rules/perf-memory.md` | HIGH | Phase 0-5 |
| Form patterns | `rules/pattern-forms.md` | MEDIUM | Phase 1 (onboarding) |

## Offline-First Architecture

**Source:** `gotrust-os/.claude/skills/react-native/resources/offline-first.md`

| Level | Mô tả | Status HaBaNa |
|-------|-------|--------------|
| Level 1 | TanStack Query cache + AsyncStorage persist | → Phase 0 (implement) |
| Level 2 | WatermelonDB full offline CRUD | → BRD Phase 6 (chưa) |
| Level 3 | Custom sync engine | Không cần |

## Supabase Postgres Optimization

**Source:** `gotrust-os/.claude/skills/supabase-postgres-best-practices/`

| Rule | Áp dụng | Priority |
|------|---------|----------|
| RLS index `family_members(user_id)` | Tách migration riêng | HIGH |
| RLS index `children(family_id)` | Tách migration riêng | HIGH |
| Batch inserts cho vaccination schedule | Phase 4 | MEDIUM |
| Cursor pagination cho recipes | Phase 4 | LOW |
| `select()` giới hạn columns | Phase 0-5 (mọi service) | MEDIUM |

## Governance Rules

**Source:** `gotrust-os/.agent/rules/`

| Rule | File | Áp dụng |
|------|------|---------|
| Docs sync bắt buộc | `docs_sync.md` | Sau mỗi phase |
| TypeScript strict, no `any` | `code_quality.md` | Mọi file mới |
| Credential guard | `sensitive_data_in_code.md` | Mọi commit |
| Post-feature checklist | `CLAUDE.md` | Sau mỗi phase |

## HaBaNa Domain Rules

**Source:** `habana/.claude/skills/habana/rules/`

| Rule | File | Áp dụng Phase |
|------|------|---------------|
| WHO Growth Standards | `who-growth.md` | Phase 3 (growth hooks giữ nguyên logic) |
| Vietnamese formats | `vietnamese-formats.md` | Mọi phase (dd/MM/yyyy, kg, cm) |
| 3-day allergen protocol | `allergen-introduction.md` | Phase 4 (food intro service) |
| Data privacy & RLS | `data-privacy.md` | Phase 0 (SecureStore) + mọi service |

## Checklist áp dụng sau MỖI phase

Adapted từ `gotrust-os/CLAUDE.md` Post-Feature Checklist:

```
# 1. Verify trên device
npx expo start --clear
# Test flow: login → navigate → data hiện → switch tab → data cached

# 2. Check memory leaks
# Navigate liên tục 20 lần giữa screens, monitor RAM

# 3. Check infinite re-render
# Console.log count trong hook → phải stable (không tăng liên tục)

# 4. Update docs (nếu API thay đổi)
# - docs/architecture/component-library.md (hooks API)
# - docs/architecture/data-model.md (nếu schema thay đổi)

# 5. Commit với conventional format
git commit -m "refactor(mobile): phase X - [mô tả]"
```
