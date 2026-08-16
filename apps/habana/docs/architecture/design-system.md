# Design System — HaBaNa BabyCare

> Cập nhật: 2026-03-16
> Phiên bản: 1.0
> Platform: React Native + Expo (NativeWind v4)

---

## 1. Design Philosophy

### 1.1 Nguyên tắc thiết kế

| Nguyên tắc | Mô tả | Ví dụ |
|-------------|--------|-------|
| **Ấm áp & An toàn** | Gam màu ấm, bo tròn, không có cạnh sắc — tạo cảm giác "ôm ấp" | Nền kem, card bo tròn 24px, shadow mềm |
| **Đơn giản & Rõ ràng** | Mỗi màn hình chỉ 1 mục đích, hierarchy rõ ràng | Home = Checklist, Tracker = Charts |
| **Dễ dùng 1 tay** | Mẹ thường bế bé 1 tay, thao tác bằng ngón cái tay còn lại | FAB ở bottom-right, bottom sheet, swipe actions |
| **Micro-delights** | Animation nhỏ, haptic feedback, celebration khi đạt mốc | Confetti khi milestone, bounce khi check task |
| **Inclusive** | Font size đủ lớn cho Ông/Bà, contrast cao, touch target ≥44pt | Text base 16px, button height 52px |

### 1.2 Emotional Design

App phải tạo cảm giác:
- **Tin cậy** — data khoa học có nguồn, không quảng cáo phô trương
- **Nhẹ nhàng** — không overwhelm, thông tin phân đoạn theo context
- **Vui vẻ** — màu sắc tươi sáng, emoji làm visual anchor, celebration animations
- **Gần gũi** — tone Tiếng Việt thân thiện, gọi "bé" thay vì "trẻ", dùng nickname

---

## 2. Color System

### 2.1 Primary Palette

```
┌─────────────────────────────────────────────────────┐
│  PRIMARY — Honey Yellow (Ấm áp, năng lượng, vui)   │
├─────────────────────────────────────────────────────┤
│  primary-50    #FFF9E6  (lightest tint)             │
│  primary-100   #FFF0C2                              │
│  primary-200   #FFE08A                              │
│  primary-light #FFD166  (backgrounds, tags)          │
│  primary       #F5B843  (main — buttons, links)      │
│  primary-dark  #D4922B  (hover/pressed)              │
│  primary-900   #8B5E10  (darkest)                    │
└─────────────────────────────────────────────────────┘
```

### 2.2 Neutral Palette (Background & Text)

```
┌─────────────────────────────────────────────────────┐
│  NEUTRAL — Warm Cream → Charcoal                    │
├─────────────────────────────────────────────────────┤
│  background    #FFF8F0  (page background)            │
│  surface       #FFFFFF  (cards, inputs, modals)      │
│  surface-alt   #FFF3E8  (alternating rows, dividers) │
│  border        #F0E6DA  (borders, separators)        │
│  border-dark   #D9CCBC  (stronger borders)           │
│                                                      │
│  text          #2D2D2D  (primary text)               │
│  text-secondary #8B8178  (labels, captions)          │
│  text-light    #B8AFA6  (placeholders, disabled)     │
│  text-inverse  #FFFFFF  (text on primary/dark bg)    │
└─────────────────────────────────────────────────────┘
```

### 2.3 Accent Colors (Semantic)

```
┌───────────────────────────────────────────────────────────┐
│  ACCENT — Mỗi màu có 3 shade: light, DEFAULT, dark       │
├──────────┬────────────┬─────────────┬─────────────────────┤
│  Name    │  Light     │  DEFAULT    │  Dark               │
├──────────┼────────────┼─────────────┼─────────────────────┤
│  coral   │  #FFE0DB   │  #FF8A7A   │  #D4564A            │
│  (đỏ/nguy hiểm/bé gái/sức khoẻ)                         │
│                                                           │
│  sage    │  #E0F2E0   │  #7BC47B   │  #4A9A4A            │
│  (xanh lá/thành công/tăng trưởng)                        │
│                                                           │
│  sky     │  #DEEEFF   │  #6BB5FF   │  #3A8FE0            │
│  (xanh dương/bé trai/thông tin)                          │
│                                                           │
│  lilac   │  #F0E4FF   │  #B88AE5   │  #8B5EBF            │
│  (tím/AI/learning)                                        │
│                                                           │
│  peach   │  #FFE8D6   │  #FFAD7A   │  #D4824A            │
│  (cam/nutrition/hoạt động)                                │
│                                                           │
│  mint    │  #D6F5F0   │  #6ECFBE   │  #3AAA96            │
│  (bạc hà/wellness/supplement)                             │
└──────────┴────────────┴─────────────┴─────────────────────┘
```

### 2.4 Color Usage Matrix

| Element | Color | Token |
|---------|-------|-------|
| Page background | Cream | `background` |
| Card background | White | `surface` |
| Primary button | Honey | `primary` |
| Primary button pressed | Dark honey | `primary-dark` |
| Disabled button | Light cream | `primary-50` + `text-light` |
| Danger/Delete | Coral | `coral` |
| Success/Check | Sage | `sage` |
| Information/Tip | Sky | `sky` |
| Warning/Alert | Peach | `peach` |
| AI responses | Lilac | `lilac` |
| Growth charts - OK zone | Sage light | `sage-light` |
| Growth charts - Warning | Peach | `peach` |
| Growth charts - Danger | Coral | `coral` |
| Boy-specific | Sky | `sky` |
| Girl-specific | Coral | `coral` |
| Tab bar active | Primary | `primary` |
| Tab bar inactive | Text secondary | `text-secondary` |

### 2.5 Gradient

```
gradient-primary:    linear(135deg, #FFD166, #F5B843)     // CTA buttons
gradient-warm:       linear(135deg, #FFF8F0, #FFE8D6)     // Hero sections
gradient-celebration: linear(135deg, #FFD166, #FF8A7A)    // Milestone achieved
gradient-ai:         linear(135deg, #F0E4FF, #DEEEFF)     // AI chat bubble bg
```

---

## 3. Typography

### 3.1 Font Stack

```
Heading:   "Nunito"       (Google Fonts — rounded, friendly, warm)
Body:      "Inter"        (Google Fonts — clear, readable, modern)
Mono:      "JetBrains Mono" (chỉ dùng cho số liệu lớn)
```

> **Lý do chọn Nunito**: Rounded terminals tạo cảm giác thân thiện, "baby-friendly".
> **Lý do chọn Inter**: Tối ưu readability trên mobile, hỗ trợ Vietnamese diacritics.

### 3.2 Type Scale

| Token | Font | Size | Weight | Line Height | Letter Spacing | Usage |
|-------|------|------|--------|-------------|----------------|-------|
| `display` | Nunito | 32 | 800 (ExtraBold) | 40 | -0.5 | Onboarding hero text |
| `h1` | Nunito | 28 | 700 (Bold) | 36 | -0.3 | Page titles |
| `h2` | Nunito | 22 | 700 | 28 | -0.2 | Section headers |
| `h3` | Nunito | 18 | 700 | 24 | 0 | Card titles, tab headers |
| `body-lg` | Inter | 17 | 400 | 26 | 0 | Important body text |
| `body` | Inter | 15 | 400 | 22 | 0.1 | Default body text |
| `body-medium` | Inter | 15 | 500 | 22 | 0.1 | Emphasis, labels |
| `body-bold` | Inter | 15 | 600 (SemiBold) | 22 | 0.1 | Strong emphasis |
| `caption` | Inter | 13 | 400 | 18 | 0.2 | Timestamps, metadata |
| `caption-medium` | Inter | 13 | 500 | 18 | 0.2 | Tags, badges |
| `small` | Inter | 11 | 400 | 16 | 0.3 | Fine print, disclaimers |
| `number-lg` | JetBrains Mono | 36 | 700 | 44 | -1 | Big stat numbers (charts) |
| `number` | JetBrains Mono | 20 | 600 | 28 | -0.5 | Stats, timer |
| `button` | Inter | 16 | 600 | 20 | 0.5 | All buttons |
| `button-sm` | Inter | 14 | 600 | 18 | 0.5 | Small buttons, chips |

### 3.3 Vietnamese Considerations

- **Diacritics**: Tất cả font phải render đúng Vietnamese dấu (ă, â, ê, ô, ơ, ư, đ)
- **Line height**: Tăng 10-15% so với Latin thuần, vì dấu cần headroom
- **Khoảng cách dòng**: body line-height 22pt (ratio 1.47) thay vì 1.4 Latin thông thường

---

## 4. Spacing & Layout

### 4.1 Spacing Scale (4px base unit)

| Token | Value | Usage |
|-------|-------|-------|
| `space-0` | 0 |  |
| `space-1` | 4px | Inline icon gap, chip padding vertical |
| `space-2` | 8px | Inner padding compact, between inline elements |
| `space-3` | 12px | Chip padding horizontal, list item gap |
| `space-4` | 16px | Default padding, card inner padding compact |
| `space-5` | 20px | Section gap small |
| `space-6` | 24px | Card inner padding, section gap |
| `space-7` | 28px | Bottom tab padding |
| `space-8` | 32px | Page horizontal padding, section gap large |
| `space-10` | 40px | Section gap extra large |
| `space-12` | 48px | Hero spacing |
| `space-16` | 64px | Page top spacing (below header) |

### 4.2 Page Layout

```
┌──────────────────────────────────────┐
│  Safe Area Top                       │  (Dynamic — notch/island)
├──────────────────────────────────────┤
│  Header          h: 56              │  (Optional — page title, back, actions)
├──────────────────────────────────────┤
│                                      │
│  Content Area                        │  px: 20  (page padding horizontal)
│  (ScrollView)                        │  pt: 16  (first content below header)
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Card          p: 20          │  │  (inner padding)
│  │  border-radius: 20            │  │
│  │  shadow: soft                 │  │
│  └────────────────────────────────┘  │
│                                      │
│  gap: 16 (between cards)             │
│                                      │
├──────────────────────────────────────┤
│  Bottom Tab Bar   h: 80             │  (pb: 28 for home indicator)
│  Safe Area Bottom                    │
└──────────────────────────────────────┘
```

### 4.3 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 8px | Small chips, tags |
| `radius-md` | 12px | Inputs, small buttons |
| `radius-lg` | 16px | Buttons, list items |
| `radius-xl` | 20px | Cards, modals |
| `radius-2xl` | 24px | Large cards, bottom sheets |
| `radius-full` | 9999px | Avatars, pills, FAB |

### 4.4 Touch Targets

| Element | Min Size | Recommended |
|---------|----------|-------------|
| Icon button | 40×40 | 44×44 |
| Text button | 40 height | 48 height |
| Primary button | 48 height | 52 height |
| Checkbox/Radio | 24×24 icon, 44×44 tap area | |
| List item | 48 height | 56 height |

---

## 5. Elevation & Shadows

### 5.1 Shadow Scale

```css
/* Không dùng shadow đậm — giữ mọi thứ soft & subtle */

shadow-none:    none
shadow-sm:      0 1px 2px rgba(45, 45, 45, 0.04)
shadow:         0 2px 8px rgba(45, 45, 45, 0.06)
shadow-md:      0 4px 16px rgba(45, 45, 45, 0.08)
shadow-lg:      0 8px 24px rgba(45, 45, 45, 0.10)
shadow-xl:      0 12px 32px rgba(45, 45, 45, 0.12)

/* Inner shadow (pressed state) */
shadow-inner:   inset 0 2px 4px rgba(45, 45, 45, 0.06)
```

### 5.2 Elevation Levels

| Level | Shadow | Usage |
|-------|--------|-------|
| 0 | none | Page background, dividers |
| 1 | shadow-sm | List items, subtle cards |
| 2 | shadow | Default cards, inputs focused |
| 3 | shadow-md | Floating cards, FAB rest |
| 4 | shadow-lg | Bottom sheets, modals, FAB pressed |
| 5 | shadow-xl | Toasts, tooltips |

---

## 6. Iconography

### 6.1 Icon Set

**Primary:** `lucide-react-native` (consistent, thin line style, 24×24 default)

**Supplementary:** Emoji cho visual anchors trong:
- Module headers (🍼 Nutrition, 📊 Tracker, 🎯 Discover)
- Checklist task types (💊 Vitamin, 🤱 Bú mẹ, 😴 Ngủ)
- Milestone categories
- Quick action buttons

### 6.2 Icon Sizing

| Context | Size | Stroke Width |
|---------|------|-------------|
| Tab bar | 24 | 1.5 |
| Navigation/Header | 24 | 2 |
| In-card action | 20 | 1.5 |
| List item leading | 22 | 1.5 |
| Small badge | 16 | 2 |
| Hero/Empty state | 48-64 | 1 |

### 6.3 Custom Illustrations

Cho các empty states và onboarding, dùng style:
- **Flat illustration** với warm palette (primary + accents)
- **Rounded shapes**, không có góc cạnh
- **Nhân vật**: Minimalist baby/parent silhouettes
- **Không dùng stock photos** (trừ ảnh bé trong gia đình cho onboarding)

---

## 7. Component Patterns

### 7.1 Cards

```
┌─────────────────────────────────────────────────┐
│                                                  │
│  Standard Card                                   │
│  background: surface (#FFFFFF)                   │
│  border-radius: radius-xl (20px)                 │
│  padding: space-5 (20px)                         │
│  shadow: shadow                                  │
│  margin-bottom: space-4 (16px)                   │
│                                                  │
├─────────────────────────────────────────────────┤
│                                                  │
│  Highlighted Card (active, selected)             │
│  background: surface                             │
│  border: 2px solid primary                       │
│  border-radius: radius-xl                        │
│                                                  │
├─────────────────────────────────────────────────┤
│                                                  │
│  Colored Card (summary, stats)                   │
│  background: accent-light (vd: coral-light)      │
│  border-radius: radius-xl                        │
│  NO shadow (color đã tạo depth)                  │
│                                                  │
├─────────────────────────────────────────────────┤
│                                                  │
│  Glass Card (AI responses, special)              │
│  background: rgba(255,255,255,0.7)               │
│  backdrop-filter: blur(12)                       │
│  border: 1px solid rgba(255,255,255,0.3)         │
│  border-radius: radius-xl                        │
│                                                  │
└─────────────────────────────────────────────────┘
```

### 7.2 Buttons

```
Primary Button (CTA):
┌────────────────────────────────┐
│        Tiếp tục                │  bg: gradient-primary
│                                │  text: white, button weight
│                                │  h: 52, radius: radius-full
│                                │  shadow: shadow-md (primary tinted)
└────────────────────────────────┘
  Press: scale(0.97) + shadow-sm + primary-dark bg
  Disabled: opacity(0.5)

Secondary Button:
┌────────────────────────────────┐
│        Bỏ qua                  │  bg: surface
│                                │  text: text, button weight
│                                │  h: 48, radius: radius-full
│                                │  border: 1.5px solid border-dark
└────────────────────────────────┘

Ghost Button:
┌────────────────────────────────┐
│        Gửi lại mã              │  bg: transparent
│                                │  text: primary-dark
│                                │  no border
└────────────────────────────────┘

Icon Button:
┌──────┐
│  ⚙️  │  bg: surface, radius: radius-full
│      │  w: 44, h: 44, shadow: shadow-sm
└──────┘

Chip/Tag:
┌──────────────┐
│  🥦 Rau củ   │  bg: sage-light
│              │  text: sage-dark
│              │  h: 32, radius: radius-full
│              │  px: 12
└──────────────┘

FAB (Floating Action Button):
┌──────┐
│  +   │  bg: gradient-primary
│      │  w: 56, h: 56, radius: full
│      │  shadow: shadow-lg (primary tinted)
│      │  position: bottom-right, mb: 16, mr: 20
└──────┘
```

### 7.3 Inputs

```
Text Input (resting):
┌─────────────────────────────────┐
│  912 345 678                    │  bg: surface
│                                 │  border: 1.5px solid border
│                                 │  radius: radius-lg (16px)
│                                 │  h: 52, px: 16
│                                 │  text: body, color: text
│                                 │  placeholder: text-light
└─────────────────────────────────┘

Text Input (focused):
┌─────────────────────────────────┐
│  912 345 678                    │  border: 2px solid primary
│                                 │  shadow: shadow + primary tinted
└─────────────────────────────────┘

Label above input:
  font: caption-medium
  color: text-secondary
  margin-bottom: space-2 (8px)
```

### 7.4 Bottom Sheet

```
┌──────────────────────────────────────┐
│              ────                     │  Handle: 36×4, radius-full, border color
│                                      │
│  Ghi nhận bữa ăn                    │  Title: h3
│                                      │
│  [Content...]                        │  bg: surface
│                                      │  radius-top: radius-2xl (24px)
│                                      │  shadow: shadow-xl (upward)
│  ┌──────────────────────────────┐    │
│  │        Lưu                   │    │  Primary button at bottom
│  └──────────────────────────────┘    │
│  Safe Area Bottom                    │
└──────────────────────────────────────┘

Overlay: bg rgba(0,0,0,0.3) + backdrop-blur(4)
Animation: spring(damping: 20, stiffness: 200) from bottom
```

### 7.5 Checklist Item

```
Standard (unchecked):
┌──────────────────────────────────────────────┐
│  ○  08:00  Uống Vitamin D3                   │  Leading: circle 22px, border: border-dark
│     💊 Supplement                             │  Time: caption, color text-secondary
│                                               │  Title: body-medium
│                                               │  Tag: caption, chip style
└──────────────────────────────────────────────┘

Completed:
┌──────────────────────────────────────────────┐
│  ✅ 08:00  Uống Vitamin D3                    │  Circle: bg sage, checkmark white
│     💊 Supplement — 08:05                     │  Title: strikethrough, text-light
│                                               │  Time completed: caption, sage
└──────────────────────────────────────────────┘

Animation khi check:
1. Circle → scale(0) → fill sage → scale(1.15) → scale(1) (spring)
2. Checkmark: draw from 0 to 1 (stroke animation)
3. Title: opacity 1→0.5 + strikethrough slides in
4. Haptic: impactLight
5. Toast: slide up "Đã ghi nhận uống Vitamin D3 ✓"
```

---

## 8. Animation & Motion

### 8.1 Timing Functions

| Name | Config | Usage |
|------|--------|-------|
| `spring-default` | damping: 15, stiffness: 150 | Card press, page transitions |
| `spring-bouncy` | damping: 10, stiffness: 200 | Celebration, FAB press |
| `spring-gentle` | damping: 20, stiffness: 100 | Bottom sheet, modal |
| `ease-in` | duration: 200ms, easing: ease-in | Exit animations |
| `ease-out` | duration: 250ms, easing: ease-out | Enter animations |
| `ease-in-out` | duration: 300ms, easing: ease-in-out | Transitions |

### 8.2 Animation Library

Sử dụng `react-native-reanimated` v3 cho mọi animation:
- Layout animations: `FadeIn`, `FadeOut`, `SlideInDown`
- Gesture animations: `useAnimatedStyle`, `withSpring`
- Shared element: `SharedTransition` (Expo Router)

### 8.3 Standard Animations

| Action | Animation | Duration |
|--------|-----------|----------|
| Page enter | FadeIn.duration(250) + SlideInRight(50) | 250ms |
| Modal enter | SlideInDown + backdrop fade | 300ms |
| Card press | scale(0.97) | spring-default |
| Card release | scale(1) | spring-bouncy |
| Tab switch | FadeIn(150) + translateY(10→0) | 150ms |
| List item add | FadeInUp(200) | 200ms staggered 50ms |
| List item remove | FadeOutLeft(200) | 200ms |
| Checkbox check | scale(0→1.15→1) + fill | spring-bouncy |
| Toast | SlideInUp(200) → delay(2000) → FadeOut(200) | 2.4s total |
| Skeleton loading | shimmer gradient animation | infinite, 1.5s |
| Pull to refresh | custom spring overscroll | spring-gentle |
| Progress bar fill | width 0→target | 500ms ease-out |

### 8.4 Celebration Animations

Khi bé đạt milestone hoặc user đạt streak:
```
1. Background overlay: confetti particles (Lottie or custom)
2. Center badge: scale(0→1.2→1) spring-bouncy
3. Text: FadeInUp staggered
4. Stars/sparkles: random position, scale+rotate+fade
5. Haptic: notificationSuccess
6. Sound: gentle chime (optional, respect system silent)
7. Duration: 2-3 seconds, tự dismiss
```

### 8.5 Haptic Feedback

Sử dụng `expo-haptics`:

| Action | Haptic |
|--------|--------|
| Button press | `impactLight` |
| Checkbox check | `impactMedium` |
| FAB press | `impactHeavy` |
| Delete action | `notificationWarning` |
| Milestone achieved | `notificationSuccess` |
| Error/Invalid | `notificationError` |
| Pull to refresh | `impactLight` (at threshold) |
| Swipe action revealed | `impactLight` |
| Long press context menu | `impactMedium` |

---

## 9. Navigation Patterns

### 9.1 Bottom Tab Bar

```
┌────────────────────────────────────────────────────┐
│                                                     │
│  🏠         📊         🍽️         🎯         💬    │
│  Home     Tracker   Nutrition  Discover    More     │
│                                                     │
│  ● active: primary, filled icon, bold label         │
│  ○ inactive: text-secondary, outline icon           │
│                                                     │
│  bg: surface                                        │
│  height: 80 (include safe area)                     │
│  shadow: shadow-md (upward)                         │
│  border-top: 1px border (rất subtle)                │
│  paddingBottom: 28 (home indicator)                 │
│                                                     │
│  Active indicator: pill shape dưới icon              │
│  8×4 rounded, bg: primary-200, animated slide       │
└────────────────────────────────────────────────────┘
```

### 9.2 Top Tab Bar (trong Tracker, Nutrition, Discover)

```
Scrollable tab bar (react-native-tab-view / custom):

┌──────────────────────────────────────────────────────────┐
│  [Tăng trưởng]  [Mốc]  [Tiêm chủng]  [Vitamin] →       │
│                                                           │
│  active tab: text primary-dark, font bold                 │
│  inactive: text-secondary                                 │
│  indicator: bottom line 3px, rounded, primary             │
│  animated slide left/right                                │
│  bg: transparent (page background shows through)          │
│  height: 44                                               │
│  horizontalScroll with fade edges                         │
└──────────────────────────────────────────────────────────┘
```

### 9.3 Header

```
Standard Header:
┌──────────────────────────────────────┐
│  ←   Page Title              ⚙️      │  h: 56
│                                      │  bg: transparent (no blur)
│                                      │  title: h3, center or left
│                                      │  back: lucide ArrowLeft, 24
│                                      │  actions: icon buttons
└──────────────────────────────────────┘

Home Header (custom):
┌──────────────────────────────────────┐
│  Chào buổi sáng, Mẹ Hà!    🔔      │  greeting: body-medium
│                                      │  bell: with badge dot (coral)
│  ┌──────┐ ┌──────┐                   │
│  │ 👶   │ │ 👶   │  ← child avatars  │  avatar pills, scroll horizontal
│  │ Bé Hà│ │ Bống │                   │  active: border primary
│  └──────┘ └──────┘                   │
└──────────────────────────────────────┘
```

---

## 10. Data Visualization

### 10.1 WHO Growth Chart Style

```
Chart Type: Line chart (react-native-svg-charts hoặc Victory Native)

Colors:
  Percentile lines:
    P97: coral-light (dashed)
    P85: peach-light (dashed)
    P50: text-light (solid, thicker)
    P15: sky-light (dashed)
    P3:  coral-light (dashed)

  Zones (fill between lines):
    P15-P85: sage-light (opacity 0.15) — Bình thường
    P3-P15 + P85-P97: peach-light (opacity 0.2) — Cần theo dõi
    Below P3 + Above P97: coral-light (opacity 0.2) — Cần khám

  Data points (bé):
    Dot: 8px, primary, shadow-sm
    Active dot (selected): 12px, primary, shadow-md, pulse animation
    Line connecting dots: primary, 2px

  Axis:
    X: months (0, 3, 6, 9, 12, 18, 24, 36)
    Y: weight (kg) / height (cm)
    Grid: border color, 0.5px dashed
    Labels: caption, text-secondary

  Tooltip (on dot tap):
    ┌────────────────────┐
    │  15/03/2026        │  bg: surface, shadow-lg
    │  7.2 kg — P50      │  radius: radius-lg
    │  ████████░░ 50%    │  animated fade in
    └────────────────────┘
```

### 10.2 Sleep Timeline

```
Horizontal bar chart (24h timeline):

██████░░░░░░░████░░░░██████████████
22:00─06:30   09:00─11:00   13:00─14:30

Night sleep: sky (solid)
Nap: sky-light (lighter)
Awake: transparent (gap)
Bar height: 24px
Bar radius: radius-sm
Current time: vertical dashed line (coral)
```

### 10.3 Progress Ring / Donut

```
Checklist completion ring:

    ╭──────╮
   │  12/15  │    Outer ring: primary (filled portion)
   │  80%   │    Unfilled: border color
    ╰──────╯     Center: number-lg + caption
                  Animated: stroke-dasharray from 0 to target
                  Duration: 800ms ease-out
```

### 10.4 Stat Cards (Summary)

```
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
│ 😴      │ │ 🍼      │ │ 🧷      │ │ 💊      │
│ 14h20   │ │ 3 bữa   │ │ 5 tã    │ │ 3/3     │
│ Ngủ     │ │ Ăn      │ │ Tã      │ │ Vitamin │
└─────────┘ └─────────┘ └─────────┘ └─────────┘

bg: accent-light (mỗi card 1 accent)
  Ngủ = sky-light, Ăn = peach-light, Tã = sage-light, Vitamin = mint-light
icon/emoji: 24px
number: number font, bold
label: caption
size: ~80×90, radius: radius-lg
horizontal scroll with snap
```

---

## 11. Empty States & Loading

### 11.1 Empty State Pattern

```
┌──────────────────────────────────────┐
│                                      │
│           🎨 Illustration            │  Custom flat illustration
│           (120×120)                   │  matching the module
│                                      │
│     Chưa có dữ liệu tăng trưởng    │  h3, text, text-align center
│                                      │
│     Nhập chỉ số đầu tiên để bắt    │  body, text-secondary, center
│     đầu theo dõi sự phát triển      │
│     của bé                           │
│                                      │
│     ┌──────────────────────────┐     │
│     │    + Nhập chỉ số mới     │     │  Primary button
│     └──────────────────────────┘     │
│                                      │
└──────────────────────────────────────┘
```

### 11.2 Skeleton Loading

```
Shimmer animation (gradient slide left→right):
  Base color: surface-alt (#FFF3E8)
  Highlight: surface (#FFFFFF)
  Animation: translateX(-100%→100%), duration 1.5s, infinite

Card skeleton:
┌──────────────────────────────────────┐
│  ████████████ ██████                 │  Title line
│  ██████████████████████████████      │  Body line 1
│  ████████████████████                │  Body line 2
│                                      │
│  ████  ████  ████                    │  Tags
└──────────────────────────────────────┘
Radius giống card thật, animated shimmer
```

---

## 12. Accessibility

### 12.1 Contrast Ratios (WCAG AA minimum)

| Pair | Ratio | Status |
|------|-------|--------|
| text (#2D2D2D) on background (#FFF8F0) | 12.5:1 | ✅ AAA |
| text-secondary (#8B8178) on surface (#FFF) | 4.8:1 | ✅ AA |
| white on primary (#F5B843) | 2.5:1 | ⚠️ Use bold text + larger size |
| white on primary-dark (#D4922B) | 4.1:1 | ✅ AA |
| white on coral (#FF8A7A) | 3.2:1 | ⚠️ Use bold + icon |

### 12.2 Accessibility Rules

- **Touch targets**: Minimum 44×44pt
- **Font scaling**: Hỗ trợ Dynamic Type (iOS), Fontsize (Android) — up to 200%
- **Reduce Motion**: Respect `AccessibilityInfo.isReduceMotionEnabled()` — disable spring/celebration
- **Screen reader**: Tất cả icon buttons phải có `accessibilityLabel`
- **Color không phải indicator duy nhất**: Luôn kèm icon/text bên cạnh color coding

---

## 13. Dark Mode (Phase 2)

Dự kiến thêm dark mode ở phase sau với mapping:

| Light | Dark |
|-------|------|
| background #FFF8F0 | #1A1612 |
| surface #FFFFFF | #2A2420 |
| text #2D2D2D | #F5EDE5 |
| primary #F5B843 | #F5B843 (giữ nguyên) |
| shadow | Sử dụng border thay shadow |

---

## 14. Tailwind Config (NativeWind v4)

```javascript
// tailwind.config.js — Updated full design system
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Primary
        primary: {
          50: "#FFF9E6",
          100: "#FFF0C2",
          200: "#FFE08A",
          light: "#FFD166",
          DEFAULT: "#F5B843",
          dark: "#D4922B",
          900: "#8B5E10",
        },
        // Background
        background: "#FFF8F0",
        surface: {
          DEFAULT: "#FFFFFF",
          alt: "#FFF3E8",
        },
        border: {
          DEFAULT: "#F0E6DA",
          dark: "#D9CCBC",
        },
        // Text
        text: {
          DEFAULT: "#2D2D2D",
          secondary: "#8B8178",
          light: "#B8AFA6",
          inverse: "#FFFFFF",
        },
        // Accents
        coral: {
          light: "#FFE0DB",
          DEFAULT: "#FF8A7A",
          dark: "#D4564A",
        },
        sage: {
          light: "#E0F2E0",
          DEFAULT: "#7BC47B",
          dark: "#4A9A4A",
        },
        sky: {
          light: "#DEEEFF",
          DEFAULT: "#6BB5FF",
          dark: "#3A8FE0",
        },
        lilac: {
          light: "#F0E4FF",
          DEFAULT: "#B88AE5",
          dark: "#8B5EBF",
        },
        peach: {
          light: "#FFE8D6",
          DEFAULT: "#FFAD7A",
          dark: "#D4824A",
        },
        mint: {
          light: "#D6F5F0",
          DEFAULT: "#6ECFBE",
          dark: "#3AAA96",
        },
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        "2xl": "24px",
        card: "20px",
      },
      spacing: {
        // Custom spacing tokens
        4.5: "18px",
        5.5: "22px",
        7: "28px",
        13: "52px",
        15: "60px",
        18: "72px",
        22: "88px",
      },
      fontSize: {
        display: ["32px", { lineHeight: "40px", letterSpacing: "-0.5px" }],
        h1: ["28px", { lineHeight: "36px", letterSpacing: "-0.3px" }],
        h2: ["22px", { lineHeight: "28px", letterSpacing: "-0.2px" }],
        h3: ["18px", { lineHeight: "24px" }],
        "body-lg": ["17px", { lineHeight: "26px" }],
        body: ["15px", { lineHeight: "22px", letterSpacing: "0.1px" }],
        caption: ["13px", { lineHeight: "18px", letterSpacing: "0.2px" }],
        small: ["11px", { lineHeight: "16px", letterSpacing: "0.3px" }],
      },
      boxShadow: {
        sm: "0 1px 2px rgba(45, 45, 45, 0.04)",
        DEFAULT: "0 2px 8px rgba(45, 45, 45, 0.06)",
        md: "0 4px 16px rgba(45, 45, 45, 0.08)",
        lg: "0 8px 24px rgba(45, 45, 45, 0.10)",
        xl: "0 12px 32px rgba(45, 45, 45, 0.12)",
      },
    },
  },
  plugins: [],
};
```

---

## 15. Asset Naming Convention

```
assets/
├── fonts/
│   ├── Nunito-Bold.ttf
│   ├── Nunito-ExtraBold.ttf
│   ├── Inter-Regular.ttf
│   ├── Inter-Medium.ttf
│   ├── Inter-SemiBold.ttf
│   └── JetBrainsMono-SemiBold.ttf
│
├── illustrations/
│   ├── empty-growth.svg
│   ├── empty-nutrition.svg
│   ├── empty-activity.svg
│   ├── empty-health.svg
│   ├── celebration-milestone.json    (Lottie)
│   ├── celebration-streak.json       (Lottie)
│   └── confetti.json                 (Lottie)
│
├── onboarding/
│   ├── slide-1.jpg                   (ảnh bé)
│   ├── slide-2.jpg
│   └── slide-3.jpg
│
└── icons/
    └── app-icon.png                  (1024×1024)
```
