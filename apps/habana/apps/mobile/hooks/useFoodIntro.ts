import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { foodIntroService } from "@/services/foodIntro";
import { queryKeys } from "@/lib/queryKeys";
import { supabase } from "@/lib/supabase";
import { differenceInDays, format } from "date-fns";
import type { FoodIntroStatus, Severity, AllergenGroup, AllergySeverity, ChildAllergy } from "@/lib/database.types";

interface AddFoodInput {
  food_name: string;
  started_date?: string;
  notes?: string;
}

export function useFoodIntro(childId: string | null) {
  const qc = useQueryClient();

  const foodsQuery = useQuery({
    queryKey: queryKeys.foodIntro(childId!),
    queryFn: () => foodIntroService.getAll(childId!),
    enabled: !!childId,
  });

  const allergiesQuery = useQuery({
    queryKey: ["allergies", childId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("child_allergies")
        .select("*")
        .eq("child_id", childId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ChildAllergy[];
    },
    enabled: !!childId,
  });

  const foods = foodsQuery.data ?? [];
  const allergies = allergiesQuery.data ?? [];

  const addFoodMutation = useMutation({
    mutationFn: (input: AddFoodInput) =>
      foodIntroService.start(childId!, input.food_name),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.foodIntro(childId!) });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reactionType, reactionSeverity }: { id: string; status: FoodIntroStatus; reactionType?: string; reactionSeverity?: Severity }) =>
      foodIntroService.updateStatus(id, status, reactionType, reactionSeverity),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.foodIntro(childId!) });
    },
  });

  const deleteFoodMutation = useMutation({
    mutationFn: (id: string) => foodIntroService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.foodIntro(childId!) });
    },
  });

  const addFood = async (input: AddFoodInput) => {
    try {
      const data = await addFoodMutation.mutateAsync(input);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const updateStatus = async (id: string, status: FoodIntroStatus, reactionInfo?: {
    reaction_type?: string;
    reaction_severity?: Severity;
  }) => {
    try {
      await updateStatusMutation.mutateAsync({
        id,
        status,
        reactionType: reactionInfo?.reaction_type,
        reactionSeverity: reactionInfo?.reaction_severity,
      });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deleteFood = async (id: string) => {
    try {
      await deleteFoodMutation.mutateAsync(id);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const addAllergy = async (allergen: AllergenGroup, severity: AllergySeverity) => {
    try {
      const { error } = await supabase.from("child_allergies").insert({
        child_id: childId!,
        allergen,
        severity,
        discovered_date: format(new Date(), "yyyy-MM-dd"),
      });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["allergies", childId] });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deleteAllergy = async (id: string) => {
    try {
      const { error } = await supabase.from("child_allergies").delete().eq("id", id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["allergies", childId] });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const today = new Date();
  const testingFoods = foods.filter(
    (f) => f.status === "testing" && differenceInDays(today, new Date(f.started_date)) <= 3
  );
  const safeFoods = foods.filter((f) => f.status === "safe");
  const allergicFoods = foods.filter((f) => f.status === "allergic");
  const pendingFoods = foods.filter(
    (f) => f.status === "testing" && differenceInDays(today, new Date(f.started_date)) > 3
  );

  return {
    foods,
    allergies,
    testingFoods,
    safeFoods,
    allergicFoods,
    pendingFoods,
    isLoading: foodsQuery.isLoading,
    addFood,
    updateStatus,
    deleteFood,
    addAllergy,
    deleteAllergy,
    refetch: () => {
      foodsQuery.refetch();
      allergiesQuery.refetch();
    },
  };
}
