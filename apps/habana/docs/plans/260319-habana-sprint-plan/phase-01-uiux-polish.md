# Phase 1: UI/UX Polish + Skeleton States

## Overview

| Thuộc tính | Giá trị |
|------------|---------|
| Priority | P1 |
| Effort | 10h |
| Status | **Done** |
| Blocker | Không |

Thêm loading skeletons, error boundaries, empty states, accessibility labels, và animation polish cho toàn bộ screens. Hiện tại app hoạt động nhưng UX chưa polished: không có skeleton khi load, một số screen thiếu empty state, chưa có screen reader labels.

## Key Insights

- Từ research: UI score 4.5/5, thiếu skeleton loaders và accessibility labels
- Component library đã có `Skeleton.tsx`, `EmptyState.tsx`, `ErrorBoundary.tsx` — chỉ cần integrate
- Design system hoàn chỉnh (NativeWind + tokens) — chỉ cần apply consistently

## Requirements

### Functional
- Mọi screen có skeleton loading state khi data đang fetch
- Mọi list có empty state với CTA phù hợp
- Error boundary wrap mọi tab screen
- Pull-to-refresh cho mọi scrollable screen
- Swipe-to-delete cho log items (feeding, sleep, diaper)

### Non-functional
- `accessibilityLabel` cho mọi interactive element
- `accessibilityRole` cho buttons, links, headers
- Touch target ≥ 44pt (kiểm tra lại)
- No layout shift khi skeleton → content

## Related Code Files

### Modify
- `app/(tabs)/home/index.tsx` — Thêm skeleton, error boundary
- `app/(tabs)/tracker/feeding.tsx` — Skeleton, swipe-to-delete
- `app/(tabs)/tracker/sleep.tsx` — Skeleton, swipe-to-delete
- `app/(tabs)/tracker/diaper.tsx` — Skeleton, swipe-to-delete
- `app/(tabs)/tracker/growth.tsx` — Skeleton cho chart area
- `app/(tabs)/tracker/checklist.tsx` — Skeleton
- `app/(tabs)/tracker/health.tsx` — Skeleton
- `app/(tabs)/tracker/milestones.tsx` — Skeleton
- `app/(tabs)/tracker/vaccines.tsx` — Skeleton
- `app/(tabs)/nutrition/recipes.tsx` — Skeleton grid
- `app/(tabs)/nutrition/food-intro.tsx` — Skeleton
- `app/(tabs)/discover/activities.tsx` — Skeleton
- `app/(tabs)/more/index.tsx` — Skeleton cho profile card

### Create
- `components/shared/SwipeToDelete.tsx` — Reusable swipe-to-delete wrapper
- `components/shared/SkeletonCard.tsx` — Pre-built skeleton cho stat cards
- `components/shared/SkeletonList.tsx` — Pre-built skeleton cho log lists

## Implementation Steps

### 1. Skeleton Components (2h)
- [x] `SkeletonCard.tsx`: 4 stat cards placeholder (dùng cho home, tracker)
- [x] `SkeletonList.tsx`: 3-5 row placeholders (dùng cho feeding, sleep, diaper logs)
- [x] `SkeletonProfile.tsx`: Avatar + text placeholder
- [x] Dùng `Animated.View` với shimmer effect (LinearGradient + Reanimated)

### 2. SwipeToDelete Component (2h)
- [x] Dùng `react-native-gesture-handler` PanGesture
- [x] Swipe left → reveal delete button (red, 80px)
- [x] Haptic feedback khi reveal
- [x] Confirm alert trước khi delete
- [x] Apply cho: FeedingRow, SleepRow, DiaperRow, HealthRow

### 3. Screen Integration — Tracker (3h)
- [x] Home: `isLoading ? <SkeletonCard /> : <StatCards />`
- [x] Feeding: skeleton list + swipe-to-delete + pull-to-refresh
- [x] Sleep: skeleton list + swipe-to-delete + pull-to-refresh
- [x] Diaper: skeleton list + swipe-to-delete + pull-to-refresh
- [x] Growth: skeleton cho chart + records list
- [x] Checklist: skeleton cho task list
- [x] Health: skeleton cho records + doctor visits
- [x] Milestones: skeleton cho milestone cards
- [x] Vaccines: skeleton cho vaccine timeline

### 4. Screen Integration — Nutrition + Discover + More (2h)
- [x] Recipes: skeleton grid (2 columns)
- [x] Food intro: skeleton cho food list + allergens
- [x] Activities: skeleton cho activity cards
- [x] More/settings: skeleton cho profile card + family section

### 5. Accessibility Labels (1h)
- [x] Audit tất cả `TouchableOpacity`, `Pressable`, `Button` → thêm `accessibilityLabel`
- [x] Thêm `accessibilityRole="button"` cho clickable elements
- [x] Thêm `accessibilityRole="header"` cho section headers
- [x] Test với VoiceOver (iOS) hoặc TalkBack (Android)

## Success Criteria

- [x] Mọi screen hiển thị skeleton thay vì blank khi loading
- [x] Mọi empty list hiển thị EmptyState với CTA
- [x] Swipe-to-delete hoạt động cho feeding/sleep/diaper logs
- [x] Pull-to-refresh hoạt động trên tất cả scrollable screens
- [x] Accessibility: VoiceOver có thể navigate và announce mọi element
- [x] Không có layout shift (skeleton → content smooth transition)

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Shimmer animation giật trên low-end device | Medium | Fallback plain gray nếu `reduceMotion` = true |
| SwipeToDelete conflict với ScrollView | Medium | Dùng `activeOffsetX` để phân biệt swipe direction |

## Next Steps

→ Phase 2: Feature Completion
