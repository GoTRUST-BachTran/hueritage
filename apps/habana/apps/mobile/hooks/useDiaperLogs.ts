import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import { diaperService, type CreateDiaperInput } from "@/services/diaper";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";
import type { DiaperType, StoolColor, StoolConsistency } from "@/lib/database.types";

interface AddDiaperInput {
  time?: string;
  diaper_type: DiaperType;
  stool_color?: StoolColor;
  stool_consistency?: StoolConsistency;
  notes?: string;
}

interface DiaperStats {
  todayTotal: number;
  wetCount: number;
  dirtyCount: number;
  bothCount: number;
  avgLast7Days: number;
}

export function useDiaperLogs(childId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const weekStart = format(subDays(new Date(), 6), "yyyy-MM-dd");

  const todayQuery = useQuery({
    queryKey: queryKeys.diaper.today(childId!, today),
    queryFn: () =>
      diaperService.getByDateRange(childId!, startOfDay(new Date()).toISOString(), endOfDay(new Date()).toISOString()),
    enabled: !!childId,
  });

  const weekQuery = useQuery({
    queryKey: queryKeys.diaper.week(childId!, weekStart),
    queryFn: () =>
      diaperService.getByDateRange(childId!, startOfDay(subDays(new Date(), 6)).toISOString(), endOfDay(new Date()).toISOString()),
    enabled: !!childId,
  });

  const todayLogs = todayQuery.data ?? [];
  const weekLogs = weekQuery.data ?? [];

  const stats: DiaperStats = {
    todayTotal: todayLogs.length,
    wetCount: todayLogs.filter((l) => l.diaper_type === "wet").length,
    dirtyCount: todayLogs.filter((l) => l.diaper_type === "dirty").length,
    bothCount: todayLogs.filter((l) => l.diaper_type === "both").length,
    avgLast7Days: Math.round(weekLogs.length / 7),
  };

  const alerts = {
    lowWet: todayLogs.filter((l) => l.diaper_type === "wet" || l.diaper_type === "both").length < 4,
    abnormalColor: todayLogs.some(
      (l) => l.stool_color === "white" || l.stool_color === "red" || l.stool_color === "black"
    ),
  };

  const addMutation = useMutation({
    mutationFn: (input: AddDiaperInput) =>
      diaperService.create({
        child_id: childId!,
        logged_by: userId!,
        time: input.time ?? new Date().toISOString(),
        diaper_type: input.diaper_type,
        stool_color: input.stool_color ?? null,
        stool_consistency: input.stool_consistency ?? null,
        notes: input.notes ?? null,
      } as CreateDiaperInput),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.diaper.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => diaperService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.diaper.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });

  const addDiaper = async (input: AddDiaperInput) => {
    try {
      const data = await addMutation.mutateAsync(input);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const deleteDiaper = async (id: string) => {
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
    alerts,
    isLoading: todayQuery.isLoading,
    addDiaper,
    deleteDiaper,
    refetch: () => {
      todayQuery.refetch();
      weekQuery.refetch();
    },
  };
}
