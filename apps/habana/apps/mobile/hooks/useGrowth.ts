import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { growthService } from "@/services/growth";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";
import type { GrowthRecord } from "@/lib/database.types";

interface AddGrowthInput {
  date: string; // yyyy-MM-dd
  weight_g?: number;
  height_cm?: number;
  head_circ_cm?: number;
  notes?: string;
}

// WHO Weight-for-age (kg) — simplified P3/P50/P97 for boys
const WHO_WEIGHT_BOYS: Record<number, [number, number, number]> = {
  0: [2.5, 3.3, 4.3], 1: [3.2, 4.3, 5.7], 2: [4.0, 5.2, 7.0],
  3: [4.5, 6.0, 7.9], 4: [5.1, 6.7, 8.6], 5: [5.5, 7.3, 9.2],
  6: [5.9, 7.8, 9.7], 7: [6.2, 8.2, 10.2], 8: [6.5, 8.5, 10.5],
  9: [6.7, 8.8, 10.9], 10: [6.9, 9.1, 11.2], 11: [7.1, 9.3, 11.5],
  12: [7.3, 9.6, 11.8], 18: [8.2, 10.9, 13.5], 24: [9.2, 12.2, 15.1],
  30: [10.0, 13.3, 16.5], 36: [10.8, 14.3, 17.8],
};

const WHO_WEIGHT_GIRLS: Record<number, [number, number, number]> = {
  0: [2.4, 3.2, 4.2], 1: [3.0, 4.0, 5.4], 2: [3.7, 4.9, 6.5],
  3: [4.2, 5.6, 7.4], 4: [4.7, 6.2, 8.1], 5: [5.1, 6.7, 8.7],
  6: [5.4, 7.1, 9.2], 7: [5.7, 7.4, 9.6], 8: [6.0, 7.7, 10.0],
  9: [6.2, 8.0, 10.3], 10: [6.4, 8.2, 10.6], 11: [6.6, 8.5, 10.9],
  12: [6.8, 8.7, 11.2], 18: [7.7, 10.2, 12.8], 24: [8.7, 11.5, 14.4],
  30: [9.5, 12.7, 15.8], 36: [10.3, 13.7, 17.2],
};

export function getWHOPercentile(
  ageMonths: number,
  weightG: number,
  gender: "male" | "female"
): { percentile: string; zone: "low" | "normal" | "high" } {
  const table = gender === "male" ? WHO_WEIGHT_BOYS : WHO_WEIGHT_GIRLS;
  const months = Object.keys(table).map(Number).sort((a, b) => a - b);
  const closest = months.reduce((prev, curr) =>
    Math.abs(curr - ageMonths) < Math.abs(prev - ageMonths) ? curr : prev
  );
  const [p3, p50, p97] = table[closest];
  const kg = weightG / 1000;

  if (kg < p3) return { percentile: "<3", zone: "low" };
  if (kg <= p50) return { percentile: "3-50", zone: "normal" };
  if (kg <= p97) return { percentile: "50-97", zone: "normal" };
  return { percentile: ">97", zone: "high" };
}

export function useGrowth(childId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.growth(childId!),
    queryFn: () => growthService.getAll(childId!),
    enabled: !!childId,
  });

  const records = query.data ?? [];
  const latest = records[records.length - 1] ?? null; // getAll returns ascending order

  const addMutation = useMutation({
    mutationFn: (input: AddGrowthInput) =>
      growthService.create({
        child_id: childId!,
        recorded_by: userId!,
        date: input.date,
        weight_g: input.weight_g ?? null,
        height_cm: input.height_cm ?? null,
        head_circ_cm: input.head_circ_cm ?? null,
        notes: input.notes ?? null,
      } as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.growth(childId!) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => growthService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.growth(childId!) });
    },
  });

  const addRecord = async (input: AddGrowthInput) => {
    try {
      const data = await addMutation.mutateAsync(input);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    records,
    latest,
    isLoading: query.isLoading,
    addRecord,
    deleteRecord,
    refetch: query.refetch,
  };
}
