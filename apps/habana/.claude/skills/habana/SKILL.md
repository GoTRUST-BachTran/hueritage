---
name: ck:habana
description: "HaBaNa BabyCare domain knowledge — data model, Vietnamese baby care standards, WHO growth, checklist logic, multi-child patterns, Supabase RLS."
argument-hint: "[feature or domain area]"
version: "1.0.0"
---

# HaBaNa BabyCare — Domain Skill

## Purpose

Domain-specific knowledge for the HaBaNa baby care app (0-36 months). Covers data model, business rules, Vietnamese localization, WHO standards, and Supabase patterns unique to this project.

## When to Use

- Implementing any feature related to baby tracking (feeding, growth, sleep, diaper)
- Working with the Supabase schema (RLS, triggers, Edge Functions)
- Adding new screens or modifying navigation
- Handling multi-child context switching
- Creating AI-powered features (meal plans, insights, recommendations)
- Implementing checklist auto-generation logic

---

## Quick Reference

### Project Structure

```
apps/mobile/                    # Main Expo app
├── app/                        # Expo Router pages
│   ├── (auth)/                 # Phone OTP → PIN → Profile
│   ├── (onboarding)/           # Family → Add Child → Routine
│   ├── (tabs)/                 # Home | Tracker | Nutrition | Discover | More
│   └── (modals)/               # Quick Feed | Quick Diaper | Sleep Timer
├── components/
│   ├── ui/                     # 12 primitives (Button, Input, Badge, etc.)
│   ├── shared/                 # 8 reusable (Card, ChildSwitcher, StatCard, etc.)
│   └── layout/                 # AuthLayout, PageLayout, ModalLayout
├── hooks/                      # 8 hooks (useChildren, useChildAge, useTodaySummary, etc.)
├── stores/                     # Zustand (auth, child, toast, ui)
├── lib/                        # supabase.ts, database.types.ts, theme.ts
├── constants/                  # Colors.ts, tokens.ts
└── types/                      # Custom TypeScript types

packages/supabase/              # Backend
├── migrations/                 # SQL schema
├── seed.sql                    # Vaccine, milestone, supplement seed data
└── functions/                  # Edge Functions (Deno) — planned
```

### Path Alias

```
@/* → apps/mobile/* (e.g., @/components/ui/Button)
```

---

## Data Model Overview

### Core Entities

| Entity | Purpose | Key Fields |
|--------|---------|------------|
| `profiles` | User account | phone, display_name, role (mẹ/bố/ông/bà), avatar |
| `families` | Family group | name, invite_code |
| `family_members` | Membership | role (owner/co_parent/grandparent) |
| `children` | Child profile | name, dob, gender, birth_weight, feeding_method, allergies |

### Tracking Entities

| Entity | Purpose | Key Fields |
|--------|---------|------------|
| `feeding_logs` | Breast/bottle/solid | type, started_at, duration, amount_ml, breast_side |
| `sleep_logs` | Sleep tracking | started_at, ended_at, quality, location |
| `diaper_logs` | Diaper changes | type (wet/dirty/mixed), color, consistency |
| `growth_records` | Weight/height/head | measured_at, weight_kg, height_cm, head_cm |
| `vaccination_records` | Vaccine tracking | vaccine_id, administered_at, batch_number |
| `supplement_logs` | Vitamin/mineral | supplement_id, given_at, amount |
| `medicine_logs` | Medicine tracking | medicine_id, given_at, dosage |

### Content Entities

| Entity | Purpose |
|--------|---------|
| `recipes` | Vietnamese baby food recipes by age bracket |
| `recipe_ingredients` | Ingredients with allergen flags |
| `activities` | Age-appropriate activities (Montessori, etc.) |
| `milestone_definitions` | WHO developmental milestones (5 domains) |
| `vaccines` | Vietnamese national vaccine schedule |

### System Entities

| Entity | Purpose |
|--------|---------|
| `checklist_tasks` | Auto-generated daily tasks |
| `checklist_completions` | Task completion → auto-create logs |
| `meal_plans` | AI-generated 7-day meal plans |
| `ai_chat_sessions` / `ai_chat_messages` | AI chatbot context |
| `questions` / `answers` / `votes` | Community Q&A |

---

## Business Rules

### Multi-Child Context

```typescript
// LUÔN filter theo activeChildId
const activeChildId = useChildStore((s) => s.activeChildId);

// Mọi query PHẢI có child_id filter
useQuery({
  queryKey: ['feeding-logs', activeChildId, date],
  queryFn: () => supabase
    .from('feeding_logs')
    .select('*')
    .eq('child_id', activeChildId)
    .gte('started_at', startOfDay)
    .lte('started_at', endOfDay),
  enabled: !!activeChildId,
});

// ChildSwitcher component ở header cho phép switch giữa các bé
```

### Checklist Auto-Generation

```
Mỗi ngày, tự động tạo checklist tasks dựa trên:
1. Tuổi bé (tháng) → số lần bú/ăn, giấc ngủ phù hợp
2. Lịch tiêm chủng → nhắc nếu đến hạn
3. Supplement schedule → vitamin D, sắt, etc.
4. Milestone reminders → các mốc phát triển cần theo dõi
5. Custom routines → từ routine-setup của phụ huynh
```

### 3-Day Allergen Introduction Rule

```
Khi giới thiệu thực phẩm mới cho bé:
- Chỉ cho ăn 1 loại mới mỗi lần
- Theo dõi 3 ngày liên tiếp trước khi thử thực phẩm mới tiếp theo
- Ghi nhận phản ứng: phát ban, nôn, tiêu chảy, khó thở
- food_introductions table tracks: food_name, started_at, reaction, severity
```

### WHO Growth Standards

```
- Sử dụng WHO Child Growth Standards (0-5 tuổi)
- Tính percentile: weight-for-age, height-for-age, weight-for-height, head-for-age, BMI-for-age
- Cảnh báo khi:
  - < 3rd percentile (suy dinh dưỡng)
  - > 97th percentile (thừa cân)
  - Tốc độ tăng trưởng giảm đột ngột (> 2 percentile bands trong 3 tháng)
```

### Feeding Guidelines by Age

| Tuổi (tháng) | Bú mẹ/sữa | Ăn dặm | Lần/ngày |
|---------------|-----------|---------|----------|
| 0-4 | 100% sữa | Không | 8-12 lần bú |
| 4-6 | Chủ yếu sữa | Bắt đầu thử (tùy bé) | 6-8 lần bú + 1-2 lần thử |
| 6-8 | Sữa chính | Bột/cháo loãng | 4-6 lần bú + 2-3 lần ăn |
| 8-10 | Sữa + ăn dặm | Cháo đặc, finger food | 3-4 lần bú + 3 lần ăn |
| 10-12 | Giảm dần | Đa dạng, cắt nhỏ | 3 lần bú + 3 lần ăn + snack |
| 12-24 | Tùy chọn | Ăn chung gia đình | 3 bữa chính + 2 snack |
| 24-36 | Tùy chọn | Ăn chung gia đình | 3 bữa chính + 2 snack |

---

## Vietnamese Localization

### Format Conventions

| Data | Format | Example |
|------|--------|---------|
| Ngày | dd/MM/yyyy | 17/03/2026 |
| Giờ | HH:mm | 14:30 |
| Số điện thoại | +84xxxxxxxxx | +84901234567 |
| Cân nặng | kg (1 decimal) | 7.5 kg |
| Chiều cao | cm (1 decimal) | 68.5 cm |
| Nhiệt độ | °C (1 decimal) | 37.2 °C |
| Lượng sữa | ml | 120 ml |
| Tuổi < 1 tháng | x ngày tuổi | 15 ngày tuổi |
| Tuổi 1-24 tháng | x tháng tuổi | 8 tháng tuổi |
| Tuổi > 24 tháng | x tuổi y tháng | 2 tuổi 3 tháng |

### Vietnamese Terms

```
Bú mẹ = Breastfeeding
Bú bình = Bottle feeding
Ăn dặm = Solid food introduction (weaning)
Cháo = Rice porridge
Bột = Cereal powder
Tã = Diaper
Giấc ngủ = Sleep
Cân nặng = Weight
Chiều cao = Height
Vòng đầu = Head circumference
Tiêm chủng = Vaccination
Vitamin = Supplement
Dị ứng = Allergy
Mốc phát triển = Milestone
```

---

## Supabase Patterns

### Row Level Security (RLS)

```sql
-- Mọi table đều có RLS enabled
-- Access pattern: user → family_members → family_id → children → data

-- Example: feeding_logs
CREATE POLICY "Users can view feeding logs of their family's children"
ON feeding_logs FOR SELECT
USING (
  child_id IN (
    SELECT c.id FROM children c
    JOIN family_members fm ON fm.family_id = c.family_id
    WHERE fm.profile_id = auth.uid()
  )
);
```

### Edge Functions Pattern

```typescript
// packages/supabase/functions/ai-chat/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // Verify user auth
  const authHeader = req.headers.get('Authorization')!;
  const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''));
  if (!user) return new Response('Unauthorized', { status: 401 });

  // Process request...
});
```

---

## References

| File | Description |
|------|-------------|
| [references/data-model.md](references/data-model.md) | Full ER diagram and table details |
| [references/design-tokens.md](references/design-tokens.md) | Color palette, spacing, typography tokens |
| [references/checklist-logic.md](references/checklist-logic.md) | Daily checklist auto-generation algorithm |

## Rules

| Rule | Description |
|------|-------------|
| [rules/who-growth.md](rules/who-growth.md) | WHO growth standards and percentile calculation |
| [rules/vietnamese-formats.md](rules/vietnamese-formats.md) | Date, number, phone, measurement formats |
| [rules/allergen-introduction.md](rules/allergen-introduction.md) | 3-day allergen introduction protocol |
| [rules/data-privacy.md](rules/data-privacy.md) | Child data privacy and RLS requirements |

## Related Skills

- `ck:react-native` — Expo + RN patterns (shared)
- `ck:expo-supabase` — Expo + Supabase integration (shared)
- `ck:databases` — PostgreSQL queries and schema design
