import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import { feedingService, type CreateFeedingInput } from "@/services/feeding";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";
import type { FeedingLog, BreastSide, BottleMilkType, MilkTemperature, MealType, FoodAmount, FoodReaction, DrinkType } from "@/lib/database.types";

type FeedType = "breast" | "bottle" | "solid" | "drink";

interface AddFeedingInput {
  type: FeedType;
  started_at?: string;
  breast_side?: BreastSide;
  duration_min?: number;
  amount_ml?: number;
  milk_type?: BottleMilkType;
  formula_brand?: string;
  temperature?: MilkTemperature;
  finished?: boolean;
  meal?: MealType;
  food_items?: string[];
  food_amount?: FoodAmount;
  food_reaction?: FoodReaction;
  has_allergy_reaction?: boolean;
  allergy_description?: string;
  drink_type?: DrinkType;
  notes?: string;
}

interface FeedingStats {
  todayTotal: number;
  breastCount: number;
  bottleCount: number;
  solidCount: number;
  drinkCount: number;
  totalBreastMin: number;
  totalMl: number;
  avgLast7Days: number;
}

export function useFeedingLogs(childId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const weekStart = format(subDays(new Date(), 6), "yyyy-MM-dd");

  const todayQuery = useQuery({
    queryKey: queryKeys.feeding.today(childId!, today),
    queryFn: () =>
      feedingService.getByDateRange(childId!, startOfDay(new Date()).toISOString(), endOfDay(new Date()).toISOString()),
    enabled: !!childId,
  });

  const weekQuery = useQuery({
    queryKey: queryKeys.feeding.week(childId!, weekStart),
    queryFn: () =>
      feedingService.getByDateRange(childId!, startOfDay(subDays(new Date(), 6)).toISOString(), endOfDay(new Date()).toISOString()),
    enabled: !!childId,
  });

  const todayLogs = todayQuery.data ?? [];
  const weekLogs = weekQuery.data ?? [];

  const stats: FeedingStats = {
    todayTotal: todayLogs.length,
    breastCount: todayLogs.filter((l) => l.type === "breast").length,
    bottleCount: todayLogs.filter((l) => l.type === "bottle").length,
    solidCount: todayLogs.filter((l) => l.type === "solid").length,
    drinkCount: todayLogs.filter((l) => l.type === "drink").length,
    totalBreastMin: todayLogs.filter((l) => l.type === "breast").reduce((s, l) => s + (l.duration_min ?? 0), 0),
    totalMl: todayLogs.filter((l) => l.type === "bottle").reduce((s, l) => s + (l.amount_ml ?? 0), 0),
    avgLast7Days: Math.round(weekLogs.length / 7),
  };

  const addMutation = useMutation({
    mutationFn: (input: AddFeedingInput) =>
      feedingService.create({
        child_id: childId!,
        logged_by: userId!,
        type: input.type,
        started_at: input.started_at ?? new Date().toISOString(),
        breast_side: input.breast_side ?? null,
        duration_min: input.duration_min ?? null,
        amount_ml: input.amount_ml ?? null,
        milk_type: input.milk_type ?? null,
        formula_brand: input.formula_brand ?? null,
        temperature: input.temperature ?? null,
        finished: input.finished ?? null,
        meal: input.meal ?? null,
        food_items: input.food_items ?? null,
        food_amount: input.food_amount ?? null,
        food_reaction: input.food_reaction ?? null,
        has_allergy_reaction: input.has_allergy_reaction ?? false,
        allergy_description: input.allergy_description ?? null,
        photo_url: null,
        drink_type: input.drink_type ?? null,
        notes: input.notes ?? null,
      } as CreateFeedingInput),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.feeding.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => feedingService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.feeding.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });

  const addFeeding = async (input: AddFeedingInput) => {
    try {
      const data = await addMutation.mutateAsync(input);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const deleteFeeding = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    todayLogs,
    weekLogs,
    stats,
    isLoading: todayQuery.isLoading,
    addFeeding,
    deleteFeeding,
    refetch: () => {
      todayQuery.refetch();
      weekQuery.refetch();
    },
  };
}
