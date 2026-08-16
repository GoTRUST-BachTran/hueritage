# Phase 4: Nutrition + Health — Recipes, Food Intro, Vaccines, Supplements

## Priority: P2
## Status: Pending
## Effort: 3h
## Blocked by: Phase 3

## Overview

2 nhóm:
- **Nutrition**: Recipes (global content), Food Introduction (per-child tracking), Shopping List (per-family)
- **Health**: Vaccination records, Supplements tracking, Health records, Doctor visits, Medicines

Nhiều bảng trong nhóm này là **read-heavy** (recipes, vaccines, supplements presets) → cache lâu. Tracking data (vaccination_records, supplement_logs) cần mutations.

## Bổ sung từ gotrust-os skills

### Từ `habana/.claude/skills/habana/rules/allergen-introduction.md`:
- **3-day introduction protocol**: Chỉ 1 thực phẩm mới/lần, 3 ngày liên tiếp
- Top 8 allergens: milk, egg, peanut, soy, wheat, shellfish, fish, tree_nut
- UI phải hiện warning nếu bé đã có allergy record
- Service cần check `child_allergies` trước khi suggest recipe

### Từ `supabase-postgres-best-practices/references/data-pagination.md`:
- Recipes list dùng cursor-based pagination thay offset (performance tốt hơn với nhiều records)
- Hoặc dùng `.range(from, to)` cho simplicity

### Từ `supabase-postgres-best-practices/references/data-batch-inserts.md`:
- Vaccination records: batch upsert khi init schedule cho bé mới

### Từ `react-native/rules/perf-images.md`:
- Recipe images PHẢI dùng `expo-image` với `placeholder` (blurhash) + `contentFit="cover"`
- `recyclingKey={recipe.id}` trong FlashList

## Screens

| Screen | File | Hook |
|--------|------|------|
| Nutrition Index | `(tabs)/nutrition/index.tsx` | `useFeedingLogs` (đã xong Phase 3) |
| Recipes | `(tabs)/nutrition/recipes.tsx` | `useRecipes` |
| Food Intro | `(tabs)/nutrition/food-intro.tsx` | `useFoodIntro` |
| Shopping List | `(tabs)/nutrition/shopping.tsx` | `useShoppingList` |
| Vaccines | `(tabs)/tracker/vaccines.tsx` | `useVaccination` |
| Health | `(tabs)/tracker/health.tsx` | `useHealth` |

## Related Code Files

### Modify
- `apps/mobile/hooks/useRecipes.ts` → TanStack Query
- `apps/mobile/hooks/useFoodIntro.ts` → TanStack Query
- `apps/mobile/hooks/useShoppingList.ts` → TanStack Query
- `apps/mobile/hooks/useVaccination.ts` → TanStack Query
- `apps/mobile/hooks/useSupplements.ts` → TanStack Query
- `apps/mobile/hooks/useHealth.ts` → TanStack Query
- Tất cả screens tương ứng

### Create
- `apps/mobile/services/recipes.ts`
- `apps/mobile/services/foodIntro.ts`
- `apps/mobile/services/shoppingList.ts`
- `apps/mobile/services/vaccination.ts`
- `apps/mobile/services/supplements.ts`
- `apps/mobile/services/health.ts`

## Implementation Steps

### Step 1: Content services (read-heavy, cache lâu)

```typescript
// services/recipes.ts
export const recipeService = {
  async getFiltered(filters: { ageMonth?: number; weaningMethod?: string; mealType?: string }) {
    let query = supabase.from("recipes")
      .select("*, recipe_ingredients(*), recipe_allergens(*)");

    if (filters.ageMonth != null) {
      query = query.lte("age_month_min", filters.ageMonth)
                   .gte("age_month_max", filters.ageMonth);
    }
    if (filters.weaningMethod) query = query.eq("weaning_method", filters.weaningMethod);
    if (filters.mealType) query = query.eq("meal_type", filters.mealType);

    const { data, error } = await query.order("title");
    if (error) throw error;
    return data;
  },
};
```

Hook với **staleTime dài** vì recipes ít thay đổi:

```typescript
export function useRecipes(filters: RecipeFilters) {
  return useQuery({
    queryKey: queryKeys.recipes.filtered(filters),
    queryFn: () => recipeService.getFiltered(filters),
    staleTime: 60 * 60 * 1000, // 1 giờ — recipes không thay đổi thường xuyên
  });
}
```

### Step 2: Vaccination tracking

```typescript
// services/vaccination.ts
export const vaccinationService = {
  async getSchedule(childId: string) {
    // Fetch all vaccines (preset) + child's vaccination records
    const [vaccines, records] = await Promise.all([
      supabase.from("vaccines").select("*").order("scheduled_month, dose_number"),
      supabase.from("vaccination_records").select("*").eq("child_id", childId),
    ]);
    // Merge: mỗi vaccine + record status
    return mergeVaccineSchedule(vaccines.data ?? [], records.data ?? []);
  },

  async updateRecord(childId: string, vaccineId: string, updates: Partial<VaccinationRecord>) {
    const { data, error } = await supabase
      .from("vaccination_records")
      .upsert({ child_id: childId, vaccine_id: vaccineId, ...updates },
        { onConflict: "child_id,vaccine_id" })
      .select().single();
    if (error) throw error;
    return data;
  },
};
```

### Step 3: Supplements tracking

```typescript
// services/supplements.ts
export const supplementService = {
  async getPresets() {
    const { data, error } = await supabase
      .from("supplements").select("*").eq("is_preset", true).order("sort_order");
    if (error) throw error;
    return data;
  },

  async getChildSupplements(childId: string) {
    const { data, error } = await supabase
      .from("child_supplements")
      .select("*, supplements(*)")
      .eq("child_id", childId)
      .eq("is_active", true);
    if (error) throw error;
    return data;
  },

  async logIntake(childId: string, supplementId: string, date: string, status: IntakeStatus) {
    const { data, error } = await supabase
      .from("supplement_logs")
      .upsert({ child_id: childId, supplement_id: supplementId, date, status },
        { onConflict: "child_id,supplement_id,date" })
      .select().single();
    if (error) throw error;
    return data;
  },
};
```

### Step 4: Food Introduction (3-day rule tracking)

```typescript
export function useFoodIntro(childId: string | null) {
  const query = useQuery({
    queryKey: queryKeys.foodIntro(childId!),
    queryFn: () => foodIntroService.getAll(childId!),
    enabled: !!childId,
  });
  // ... mutations cho startNew, updateStatus
}
```

### Step 5: Shopping List

```typescript
export function useShoppingList(familyId: string | null) {
  const query = useQuery({
    queryKey: queryKeys.shoppingList(familyId!),
    queryFn: () => shoppingService.getAll(familyId!),
    enabled: !!familyId,
    staleTime: 10 * 60 * 1000, // 10 phút
  });
  // ... mutations cho add, toggle, delete
}
```

### Step 6: Health records

```typescript
// Gộp health_records + doctor_visits + medicines vào 1 service
export const healthService = {
  async getRecords(childId: string) { ... },
  async getDoctorVisits(childId: string) { ... },
  async getMedicines(childId: string) { ... },
  async addRecord(record: CreateHealthRecord) { ... },
  // ...
};
```

## Todo List

- [ ] Tạo `services/recipes.ts`
- [ ] Tạo `services/foodIntro.ts`
- [ ] Tạo `services/shoppingList.ts`
- [ ] Tạo `services/vaccination.ts`
- [ ] Tạo `services/supplements.ts`
- [ ] Tạo `services/health.ts`
- [ ] Refactor `hooks/useRecipes.ts` → useQuery (staleTime: 1h)
- [ ] Refactor `hooks/useFoodIntro.ts` → useQuery + mutations
- [ ] Refactor `hooks/useShoppingList.ts` → useQuery + mutations
- [ ] Refactor `hooks/useVaccination.ts` → useQuery + mutations
- [ ] Refactor `hooks/useSupplements.ts` → useQuery + mutations
- [ ] Refactor `hooks/useHealth.ts` → useQuery + mutations
- [ ] Update tất cả screens tương ứng
- [ ] Test: recipes filter hoạt động, data cached khi navigate
- [ ] Test: toggle vaccine status → server sync
- [ ] Test: supplement log today → checklist auto-update

## Success Criteria

1. Recipes load 1 lần, cached 1 giờ — navigate away + back = instant
2. Vaccine schedule hiện đúng trạng thái (upcoming/done/overdue)
3. Supplement log → auto invalidate checklist + summary queries
4. Food intro 3-day tracking hoạt động chính xác
5. Shopping list sync giữa family members

## Next Steps

→ Phase 5: Discover + More
