# Component Library — HaBaNa BabyCare

> Cập nhật: 2026-03-16
> Phiên bản: 1.0
> Pattern: Atomic Design (Atoms → Molecules → Organisms → Templates)

---

## 1. Architecture Overview

### 1.1 Component Hierarchy

```
components/
├── ui/                          # ATOMS — Primitives (unstyled logic + design tokens)
│   ├── Button.tsx
│   ├── IconButton.tsx
│   ├── Input.tsx
│   ├── Checkbox.tsx
│   ├── Radio.tsx
│   ├── Switch.tsx
│   ├── Badge.tsx
│   ├── Chip.tsx
│   ├── Avatar.tsx
│   ├── ProgressRing.tsx
│   ├── ProgressBar.tsx
│   ├── Skeleton.tsx
│   ├── Divider.tsx
│   ├── Toast.tsx
│   └── Icon.tsx
│
├── shared/                      # MOLECULES — Reusable compound components
│   ├── Card.tsx
│   ├── ListItem.tsx
│   ├── BottomSheet.tsx
│   ├── EmptyState.tsx
│   ├── SectionHeader.tsx
│   ├── StatCard.tsx
│   ├── FilterChips.tsx
│   ├── SearchBar.tsx
│   ├── DatePicker.tsx
│   ├── TimePicker.tsx
│   ├── NumberStepper.tsx
│   ├── EmojiSelector.tsx
│   ├── PhotoPicker.tsx
│   ├── ChildSwitcher.tsx
│   └── QuickActionBar.tsx
│
├── charts/                      # DATA VIZ — Specialized chart components
│   ├── GrowthChart.tsx
│   ├── SleepTimeline.tsx
│   ├── NutritionDonut.tsx
│   ├── WeeklyBarChart.tsx
│   └── ComplianceCalendar.tsx
│
├── checklist/                   # ORGANISMS — Checklist-specific
│   ├── ChecklistItem.tsx
│   ├── ChecklistSection.tsx
│   ├── ChecklistProgress.tsx
│   ├── StreakBadge.tsx
│   └── QuickLogSheet.tsx
│
├── tracker/                     # ORGANISMS — Tracker-specific
│   ├── MilestoneCard.tsx
│   ├── VaccineCard.tsx
│   ├── SupplementRow.tsx
│   ├── SleepLogItem.tsx
│   ├── DiaperLogItem.tsx
│   ├── HealthRecordItem.tsx
│   └── GrowthRecordRow.tsx
│
├── nutrition/                   # ORGANISMS — Nutrition-specific
│   ├── RecipeCard.tsx
│   ├── RecipeDetail.tsx
│   ├── FeedingLogItem.tsx
│   ├── MealPlanDay.tsx
│   ├── FoodIntroCard.tsx
│   ├── AllergenChips.tsx
│   └── ShoppingListItem.tsx
│
├── discover/                    # ORGANISMS — Activities/Learning
│   ├── ActivityCard.tsx
│   ├── ArticleCard.tsx
│   ├── FlashcardViewer.tsx
│   └── MethodCard.tsx
│
├── ai/                          # ORGANISMS — AI/Community
│   ├── ChatBubble.tsx
│   ├── ChatInput.tsx
│   ├── AIInsightCard.tsx
│   ├── QuestionCard.tsx
│   └── AnswerCard.tsx
│
└── layout/                      # TEMPLATES — Page-level layouts
    ├── PageLayout.tsx
    ├── TabPageLayout.tsx
    ├── ModalLayout.tsx
    ├── AuthLayout.tsx
    └── OnboardingLayout.tsx
```

### 1.2 Import Convention

```typescript
// Atoms — import from @/components/ui
import { Button, Input, Badge, Avatar } from "@/components/ui";

// Shared — import from @/components/shared
import { Card, BottomSheet, StatCard } from "@/components/shared";

// Domain — import directly
import { RecipeCard } from "@/components/nutrition/RecipeCard";
import { ChecklistItem } from "@/components/checklist/ChecklistItem";

// Layout — import from @/components/layout
import { PageLayout } from "@/components/layout/PageLayout";
```

---

## 2. Atoms (ui/)

### 2.1 Button

```typescript
interface ButtonProps {
  variant: "primary" | "secondary" | "ghost" | "danger";
  size: "sm" | "md" | "lg";
  label: string;
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  onPress: () => void;
}

// Variants mapping:
// primary:   bg-primary, text-white, shadow-md, h-13 (52px), rounded-full
// secondary: bg-surface, text-text, border border-dark, h-12, rounded-full
// ghost:     bg-transparent, text-primary-dark, no border
// danger:    bg-coral, text-white, rounded-full

// Sizes:
// sm: h-9 (36px), text-button-sm, px-4
// md: h-12 (48px), text-button, px-6
// lg: h-13 (52px), text-button, px-8

// States:
// pressed: Animated.scale(0.97) + darker bg
// disabled: opacity-50, no press
// loading: ActivityIndicator replaces label
```

### 2.2 Input

```typescript
interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  type?: "text" | "number" | "phone" | "password";
  prefix?: React.ReactNode;   // VD: "+84" cho phone
  suffix?: React.ReactNode;   // VD: "kg", "cm"
  error?: string;
  helper?: string;
  multiline?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
}

// Structure:
// [Label]                        caption-medium, text-secondary, mb-2
// ┌──────────────────────┐
// │ [prefix] [input] [suffix] │   bg-surface, border, rounded-lg, h-13, px-4
// └──────────────────────┘
// [Error message]               caption, coral
// [Helper text]                 caption, text-secondary
//
// Focus: border-primary, shadow (primary tinted)
// Error: border-coral
```

### 2.3 Checkbox

```typescript
interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md";         // sm=20, md=24
  accentColor?: string;       // default: sage
}

// Unchecked: circle, border border-dark, bg transparent
// Checked: circle, bg sage, checkmark icon white
// Animation: scale spring + fill + checkmark stroke draw
// Haptic: impactMedium on check
```

### 2.4 Avatar

```typescript
interface AvatarProps {
  uri?: string | null;
  name: string;               // fallback initials
  size: "xs" | "sm" | "md" | "lg" | "xl";
  badge?: "online" | "streak" | number;
  borderColor?: string;
}

// Sizes: xs=28, sm=36, md=44, lg=56, xl=80
// Fallback: bg primary-light, text primary-dark, initials (1-2 chars)
// Badge: absolute top-right, 12px circle
// Image: expo-image with fade-in placeholder
```

### 2.5 Badge

```typescript
interface BadgeProps {
  label: string;
  variant: "primary" | "sage" | "coral" | "sky" | "peach" | "lilac" | "mint" | "neutral";
  size?: "sm" | "md";
  icon?: string;              // emoji
}

// sm: h-6, text-small, px-2, rounded-full
// md: h-8, text-caption-medium, px-3, rounded-full
// Variant maps to light bg + dark text of that color
```

### 2.6 ProgressRing

```typescript
interface ProgressRingProps {
  progress: number;           // 0-1
  size: number;               // diameter
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode; // center content
  animated?: boolean;
}

// SVG circle, animated stroke-dasharray
// Default: primary track, border trackColor
```

### 2.7 Skeleton

```typescript
interface SkeletonProps {
  width: number | "full";
  height: number;
  radius?: number;
  style?: ViewStyle;
}

// Shimmer animation: surface-alt base, surface highlight
// LinearGradient animated translateX
```

### 2.8 Toast

```typescript
// Global toast system via Zustand store

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
  icon?: string;              // emoji
  duration?: number;          // default 2500ms
  action?: { label: string; onPress: () => void };
}

// Position: bottom, above tab bar (mb-24)
// Animation: SlideInUp + FadeOut
// Auto-dismiss after duration
// Swipe to dismiss
```

---

## 3. Molecules (shared/)

### 3.1 Card

```typescript
interface CardProps {
  variant?: "default" | "highlighted" | "colored" | "glass";
  color?: string;             // for colored variant
  onPress?: () => void;
  onLongPress?: () => void;
  children: React.ReactNode;
  padding?: "sm" | "md" | "lg";
}

// default: bg-surface, shadow, rounded-xl, p-5
// highlighted: + border-2 border-primary
// colored: bg-[color]-light, no shadow
// glass: bg-white/70, backdrop-blur, border white/30
//
// Press animation: scale(0.97) spring
// Long press: haptic + optional context menu
```

### 3.2 ListItem

```typescript
interface ListItemProps {
  leading?: React.ReactNode;  // icon, avatar, emoji
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode; // chevron, badge, switch
  onPress?: () => void;
  showDivider?: boolean;
  swipeActions?: SwipeAction[];
}

// h-14 (56px) min, px-4
// leading: 40px container, mr-3
// title: body-medium
// subtitle: caption, text-secondary
// trailing: ml-auto
// divider: border-b border, mx-4 (inset)
//
// Swipe left: Delete (coral bg)
// Swipe right: Archive/Complete (sage bg)
```

### 3.3 BottomSheet

```typescript
interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  snapPoints?: number[];      // [0.4, 0.7, 1] of screen height
  children: React.ReactNode;
}

// Uses @gorhom/bottom-sheet
// Handle bar: 36×4, bg border-dark, rounded-full, centered
// Header: title h3, close X icon top-right
// Content: scrollable
// Overlay: rgba(0,0,0,0.3) + backdrop-blur(4px)
// Animation: spring-gentle
// Gesture: swipe down to close
```

### 3.4 EmptyState

```typescript
interface EmptyStateProps {
  illustration: "growth" | "nutrition" | "activity" | "health" | "community" | "generic";
  title: string;
  description: string;
  action?: { label: string; onPress: () => void };
}

// Layout: centered vertical
// Illustration: 120×120, with subtle float animation
// Title: h3, text, center
// Description: body, text-secondary, center
// Action: primary button, mt-6
```

### 3.5 StatCard

```typescript
interface StatCardProps {
  emoji: string;
  value: string;
  label: string;
  color: "sky" | "peach" | "sage" | "mint" | "coral" | "lilac";
  onPress?: () => void;
  trend?: "up" | "down" | "stable";
}

// w-20 (80px), h-22 (90px), rounded-xl
// bg: [color]-light
// emoji: 24px, center
// value: number font, bold, mt-1
// label: caption, text-secondary
// trend arrow: small icon, colored
```

### 3.6 ChildSwitcher

```typescript
interface ChildSwitcherProps {
  children: Child[];
  activeChildId: string;
  onSwitch: (childId: string) => void;
  showAllOption?: boolean;
}

// Horizontal scroll, gap-3
// Each child: Avatar(md) + name below
// Active: ring-2 ring-primary, name bold
// "Tất cả" option: special icon, shown when showAllOption=true
// Animated indicator slide
```

### 3.7 FilterChips

```typescript
interface FilterChipsProps {
  filters: { id: string; label: string; icon?: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  singleSelect?: boolean;
}

// Horizontal scroll, gap-2
// Chip: rounded-full, px-3, h-8
// Unselected: bg-surface, border border, text text-secondary
// Selected: bg-primary-100, border-primary, text primary-dark
// Animated transition between states
```

### 3.8 SearchBar

```typescript
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFocus?: () => void;
  autoFocus?: boolean;
}

// bg-surface, rounded-xl, h-12, px-4
// Leading: Search icon (lucide), text-light
// Clear button (X) when value.length > 0
// Focus: border-primary
// Cancel button slides in on focus (animated)
```

### 3.9 DatePicker / TimePicker

```typescript
interface DatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  mode: "date" | "time" | "datetime";
  label?: string;
  minDate?: Date;
  maxDate?: Date;
  format?: string;            // default: "dd/MM/yyyy"
}

// Trigger: Input-like appearance showing formatted date
// Picker: BottomSheet with native DateTimePicker
// Or custom scroll picker for better UX
// Vietnamese locale: dd/MM/yyyy, 24h
```

### 3.10 PhotoPicker

```typescript
interface PhotoPickerProps {
  uri?: string | null;
  onPick: (uri: string) => void;
  shape?: "circle" | "square";
  size?: number;
  placeholder?: React.ReactNode;
}

// Circle: rounded-full, bg primary-light, Camera icon center
// Square: rounded-xl, bg surface-alt, dashed border
// Tap: ActionSheet → "Chụp ảnh" / "Chọn từ thư viện"
// Uses expo-image-picker
// Preview: Image with overlay edit icon
```

---

## 4. Chart Components (charts/)

### 4.1 GrowthChart

```typescript
interface GrowthChartProps {
  type: "weight" | "height" | "head_circ" | "bmi";
  gender: "male" | "female";
  dataPoints: { date: Date; value: number }[];
  birthDate: Date;
  onPointPress?: (point: DataPoint) => void;
}

// WHO percentile data bundled as JSON
// react-native-svg for rendering
// Pinch-to-zoom on chart area
// Tap data point → tooltip with details
// Swipe horizontal to pan time axis
```

### 4.2 SleepTimeline

```typescript
interface SleepTimelineProps {
  logs: SleepLog[];
  date: Date;
  showStandard?: boolean;     // show recommended sleep overlay
}

// 24h horizontal bar
// Touch log bar → popup with details
// Current time indicator
```

### 4.3 ComplianceCalendar

```typescript
interface ComplianceCalendarProps {
  data: { date: string; status: "taken" | "missed" | "pending" }[];
  month: Date;
  onDayPress?: (date: string) => void;
}

// Calendar grid (7 cols)
// Day cells: circle 32px
// taken: sage bg, checkmark
// missed: coral bg, X
// pending: border dashed
// today: ring primary
```

---

## 5. Domain Organisms

### 5.1 ChecklistItem

```typescript
interface ChecklistItemProps {
  task: ChecklistTask;
  isCompleted: boolean;
  completedAt?: Date;
  onToggle: () => void;
  onLongPress?: () => void;
}

// See design-system.md §7.5 for full spec
// Key behaviors:
// - Check → appropriate quick action based on task_source
// - Supplement/Medicine → instant check + create log
// - Feeding → open QuickLogSheet
// - Sleep → start SleepTimer
// - Custom → instant check
// - Uncheck → confirm + remove linked log
```

### 5.2 RecipeCard

```typescript
interface RecipeCardProps {
  recipe: Recipe;
  variant?: "horizontal" | "vertical";
  childAllergies?: string[];
  onPress: () => void;
  onFavorite?: () => void;
}

// Vertical (grid): image top, text bottom
//   w: (screen-40)/2, image h-32, rounded-xl
//   title: body-medium, 2 lines max
//   meta: "20 phút · Dễ", caption, text-secondary
//   allergen warning: small coral badge if matches child allergies
//
// Horizontal (list): image left, text right
//   h-24, image w-24, rounded-lg
//   title + meta + tags
```

### 5.3 MilestoneCard

```typescript
interface MilestoneCardProps {
  milestone: MilestoneDefinition;
  status: "achieved" | "expected" | "upcoming" | "overdue";
  achievedDate?: Date;
  onPress: () => void;
  onMarkAchieved?: () => void;
}

// achieved: sage-light bg, checkmark badge, date shown
// expected: surface bg, pulsing dot (should achieve now)
// upcoming: surface bg, muted
// overdue: coral-light bg, warning icon
//
// Dev area icon/emoji mapping:
//   gross_motor: 🏃  fine_motor: ✋  language: 💬
//   cognitive: 🧠   social_emotional: 💝  sensory: 👁️
```

### 5.4 VaccineCard

```typescript
interface VaccineCardProps {
  vaccine: Vaccine;
  record?: VaccinationRecord;
  childDob: Date;
  onPress: () => void;
}

// Status color coding:
//   upcoming: sky badge "Sắp tới"
//   done: sage badge "Đã tiêm" + date
//   overdue: coral badge "Trễ X ngày" + pulsing
//   skipped: neutral badge "Bỏ qua"
//
// Layout: icon 💉 + title + dose info + status badge + date
// Free vs Paid: small tag (sage = miễn phí, peach = dịch vụ)
```

### 5.5 ChatBubble

```typescript
interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  timestamp: Date;
  isStreaming?: boolean;
}

// user: bg-primary-100, rounded-xl (top-right sharp), align right
// assistant: bg-lilac-light, rounded-xl (top-left sharp), align left
//   AI icon: small lilac avatar with sparkle ✨
//   Citations: expandable "📚 Nguồn tham khảo" section
//   Streaming: typing indicator (3 dots bounce)
//   Disclaimer: small text at bottom of AI responses
```

---

## 6. Layout Templates

### 6.1 PageLayout

```typescript
interface PageLayoutProps {
  title?: string;
  showBack?: boolean;
  headerRight?: React.ReactNode;
  scrollable?: boolean;
  fab?: { icon: LucideIcon; onPress: () => void };
  children: React.ReactNode;
}

// SafeAreaView → flex-1 bg-background
// Optional header (56h)
// Content: ScrollView or View
// Optional FAB: absolute bottom-right
```

### 6.2 TabPageLayout

```typescript
interface TabPageLayoutProps {
  tabs: { key: string; title: string; icon?: string }[];
  activeTab: string;
  onTabChange: (key: string) => void;
  headerContent?: React.ReactNode;  // above tabs (eg. child switcher)
  children: React.ReactNode;
}

// Header content area (flexible)
// Scrollable top tab bar
// Tab content area (swipeable via PagerView)
```

### 6.3 ModalLayout

```typescript
interface ModalLayoutProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;    // action buttons
}

// Full screen or bottom sheet
// Handle bar + title + close X
// Scrollable content
// Fixed footer with actions (above safe area)
```

---

## 7. Hook Library

### 7.1 Data Hooks

```typescript
// Supabase data hooks (TanStack Query wrapper)
useChild(childId: string)           → { child, isLoading }
useActiveChild()                    → { child, switchChild }
useChildren()                       → { children, isLoading }

useGrowthRecords(childId)           → { records, addRecord, isLoading }
useMilestones(childId, filters?)    → { milestones, markAchieved }
useVaccinations(childId)            → { records, markDone }
useSupplements(childId)             → { supplements, logIntake }

useFeedingLogs(childId, date?)      → { logs, addLog }
useSleepLogs(childId, date?)        → { logs, addLog, activeTimer }
useDiaperLogs(childId, date?)       → { logs, addLog }

useChecklist(childId, date)         → { tasks, toggleTask, addTask }
useStreak(childId)                  → { current, longest }

useRecipes(filters?)                → { recipes, isLoading, hasMore }
useActivities(filters?)             → { activities, isLoading }
useArticles(filters?)               → { articles, isLoading }

useAIChatSession(sessionId)         → { messages, sendMessage, isStreaming }
useAIInsights(childId)              → { weekly, monthly }

useNotifications()                  → { notifications, unreadCount, markRead }
```

### 7.2 Utility Hooks

```typescript
useChildAge(dob: Date, gestationalWeeks?: number)
  → { months, days, correctedMonths?, ageLabel: "7 tháng 12 ngày" }

useTimeOfDay()
  → "morning" | "afternoon" | "evening" | "night"
  // For greeting: "Chào buổi sáng, Mẹ Hà!"

useAgeContent(childAge: number)
  → { recipes, activities, milestones, articles }
  // Filter all content by child's current age

useAllergenFilter(childId: string)
  → { allergens, filterRecipes: (recipes) => safeRecipes }

useOfflineSync()
  → { isOnline, pendingCount, sync, lastSynced }

useHaptic()
  → { light, medium, heavy, success, warning, error }
```

---

## 8. State Management (Zustand)

### 8.1 Store Architecture

```typescript
stores/
├── auth.ts           # Session, user profile
├── child.ts          # Active child, children list
├── checklist.ts      # Today's checklist state
├── toast.ts          # Global toast queue
├── ui.ts             # UI preferences (theme, reduce motion)
└── offline.ts        # Offline queue, sync status
```

### 8.2 Store: auth

```typescript
interface AuthStore {
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile) => void;
  signOut: () => Promise<void>;
}
```

### 8.3 Store: child

```typescript
interface ChildStore {
  children: Child[];
  activeChildId: string | null;
  setChildren: (children: Child[]) => void;
  setActiveChild: (id: string) => void;
  activeChild: () => Child | undefined;
  addChild: (child: Child) => void;
  updateChild: (id: string, updates: Partial<Child>) => void;
}
```

### 8.4 Store: toast

```typescript
interface ToastStore {
  toasts: Toast[];
  show: (toast: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}
```

---

## 9. Screen Composition Examples

### 9.1 Home Dashboard

```
<PageLayout scrollable>
  <HomeHeader>
    <Greeting />
    <NotificationBell />
    <ChildSwitcher />
  </HomeHeader>

  <ChecklistProgress progress={12/15} streak={14} />

  <ChecklistSection title="Buổi sáng" timeRange="6:00 - 11:00">
    <ChecklistItem task={vitaminD3} />
    <ChecklistItem task={morning Feed} />
    <ChecklistItem task={tummyTime} />
  </ChecklistSection>

  <ChecklistSection title="Buổi trưa" ... />
  <ChecklistSection title="Buổi chiều" ... />
  <ChecklistSection title="Buổi tối" ... />

  <SectionHeader title="Tóm tắt hôm nay" />
  <HorizontalScroll>
    <StatCard emoji="😴" value="14h20" label="Ngủ" color="sky" />
    <StatCard emoji="🍼" value="3 bữa" label="Ăn" color="peach" />
    <StatCard emoji="🧷" value="5 tã" label="Tã" color="sage" />
    <StatCard emoji="💊" value="3/3" label="Vitamin" color="mint" />
  </HorizontalScroll>
</PageLayout>

<FAB icon={Plus} onPress={openAddTaskSheet} />
```

### 9.2 Growth Tracker

```
<TabPageLayout
  tabs={["Tăng trưởng", "Mốc", "Tiêm chủng", "Vitamin", ...]}
  headerContent={<ChildSwitcher />}
>
  {/* Tab: Tăng trưởng */}
  <FilterChips filters={["Cân nặng", "Chiều cao", "Chu vi đầu", "BMI"]} />

  <GrowthChart
    type={selectedMetric}
    gender={child.gender}
    dataPoints={records}
    birthDate={child.dob}
  />

  <HorizontalScroll>
    <StatCard emoji="⚖️" value="7.2kg" label="P50" color="sage" />
    <StatCard emoji="📏" value="68cm" label="P60" color="sky" />
    <StatCard emoji="🧠" value="43cm" label="P45" color="lilac" />
  </HorizontalScroll>

  <Button label="+ Nhập chỉ số mới" onPress={openGrowthForm} />

  <SectionHeader title="Lịch sử" />
  <FlatList data={records} renderItem={GrowthRecordRow} />
</TabPageLayout>
```

### 9.3 Recipe Detail

```
<PageLayout showBack title="">
  <Image source={recipe.image} height={280} />

  <View padding-6>
    <Text h2>{recipe.title}</Text>
    <View row gap-2 mt-2>
      <Badge label={`${recipe.age_month_min}-${recipe.age_month_max} tháng`} variant="primary" />
      <Badge label={recipe.difficulty} variant="sage" />
      <Badge label={`${recipe.cook_time_min} phút`} variant="sky" />
    </View>

    {hasAllergenWarning && (
      <Card variant="colored" color="coral" mt-4>
        ⚠️ Chứa: {matchedAllergens.join(", ")}
      </Card>
    )}

    <TabView tabs={["Nguyên liệu", "Cách làm", "Dinh dưỡng"]}>
      <IngredientList ingredients={recipe.ingredients} />
      <StepList steps={recipe.steps} />
      <NutritionTable nutrition={recipe} />
    </TabView>

    <Divider mt-6 />

    <Text body mt-4>💡 {recipe.tips}</Text>
    <Text caption mt-2>📚 Nguồn: {recipe.source}</Text>
  </View>
</PageLayout>

<BottomBar>
  <Button variant="secondary" icon={Heart} label="Yêu thích" />
  <Button variant="primary" icon={ShoppingCart} label="Mua nguyên liệu" />
</BottomBar>
```

---

## 10. Dependencies

### 10.1 UI Libraries

| Package | Purpose |
|---------|---------|
| `nativewind` | TailwindCSS for React Native |
| `react-native-reanimated` | Animations |
| `react-native-gesture-handler` | Gestures (swipe, pinch) |
| `@gorhom/bottom-sheet` | Bottom sheets |
| `react-native-svg` | Charts, icons |
| `expo-haptics` | Haptic feedback |
| `expo-image` | Optimized image loading |
| `expo-image-picker` | Camera/gallery |
| `lucide-react-native` | Icons |
| `lottie-react-native` | Lottie animations (celebration) |
| `react-native-mmkv` | Fast key-value storage (preferences) |

### 10.2 Data Libraries

| Package | Purpose |
|---------|---------|
| `@tanstack/react-query` | Server state, caching |
| `zustand` | Client state |
| `@supabase/supabase-js` | Backend client |
| `date-fns` | Date manipulation |
| `date-fns/locale/vi` | Vietnamese locale |

### 10.3 Chart Libraries (evaluate)

| Option | Pros | Cons |
|--------|------|------|
| `victory-native` | Feature-rich, animated | Heavy bundle |
| `react-native-svg-charts` | Lightweight, flexible | Less features |
| `react-native-gifted-charts` | Beautiful out of box | Less customizable |
| **Custom SVG** | Full control, lightest | More effort |

> **Recommendation**: Custom SVG cho Growth Chart (cần percentile zones rất cụ thể), `react-native-gifted-charts` cho bar/donut charts đơn giản.
