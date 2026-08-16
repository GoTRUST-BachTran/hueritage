import { useQuery } from "@tanstack/react-query";
import { recipesService, type RecipeFilters } from "@/services/recipes";
import { queryKeys } from "@/lib/queryKeys";
import type { WeaningMethod, MealType, Difficulty } from "@/lib/database.types";

interface UseRecipeFilters {
  ageMonths?: number;
  weaningMethod?: WeaningMethod;
  mealType?: MealType;
  difficulty?: Difficulty;
  search?: string;
}

export function useRecipes(filters: UseRecipeFilters = {}) {
  const serviceFilters: RecipeFilters = {
    ageMonth: filters.ageMonths,
    weaningMethod: filters.weaningMethod,
    mealType: filters.mealType,
  };

  const query = useQuery({
    queryKey: queryKeys.recipes.filtered({ ...serviceFilters, difficulty: filters.difficulty }),
    queryFn: () => recipesService.getFiltered(serviceFilters),
    staleTime: 30 * 60 * 1000, // 30min - recipes don't change often
  });

  const recipes = query.data ?? [];

  // Client-side filters for search and difficulty (not in service)
  let filtered = recipes;
  if (filters.difficulty) {
    filtered = filtered.filter((r) => r.difficulty === filters.difficulty);
  }
  if (filters.search) {
    const s = filters.search.toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.title.toLowerCase().includes(s) ||
        r.description?.toLowerCase().includes(s)
    );
  }

  return {
    recipes: filtered,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
