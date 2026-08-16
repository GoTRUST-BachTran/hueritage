import { supabase } from "@/lib/supabase";
import type { Recipe, WeaningMethod, MealType } from "@/lib/database.types";

export interface RecipeFilters {
  ageMonth?: number;
  weaningMethod?: WeaningMethod;
  mealType?: MealType;
  foodGroup?: string;
}

export const recipesService = {
  async getFiltered(filters: RecipeFilters) {
    let query = supabase
      .from("recipes")
      .select("*, recipe_ingredients(*), recipe_allergens(*)");

    if (filters.ageMonth != null) {
      query = query.lte("age_month_min", filters.ageMonth).gte("age_month_max", filters.ageMonth);
    }
    if (filters.weaningMethod) query = query.eq("weaning_method", filters.weaningMethod);
    if (filters.mealType) query = query.eq("meal_type", filters.mealType);
    if (filters.foodGroup) query = query.eq("food_group", filters.foodGroup);

    const { data, error } = await query.order("title");
    if (error) throw error;
    return data as Recipe[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from("recipes")
      .select("*, recipe_ingredients(*), recipe_steps(*), recipe_allergens(*)")
      .eq("id", id)
      .single();
    if (error) throw error;
    return data as Recipe;
  },
};
