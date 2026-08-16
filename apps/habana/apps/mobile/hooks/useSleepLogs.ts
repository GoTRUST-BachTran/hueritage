import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import { sleepService, type CreateSleepInput } from "@/services/sleep";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";
import type { SleepLog, SleepType, SleepQuality, SleepPlace } from "@/lib/database.types";

interface AddSleepInput {
  started_at: string;
  ended_at?: string;
  sleep_type: SleepType;
  quality?: SleepQuality;
  place?: SleepPlace;
  notes?: string;
}

interface SleepStats {
  todayTotal: number; // minutes
  nightTotal: number;
  napTotal: number;
  napCount: number;
  avgLast7Days: number; // minutes per day
}

const calcMinutes = (log: SleepLog): number => {
  if (!log.ended_at) return 0;
  return Math.round(
    (new Date(log.ended_at).getTime() - new Date(log.started_at).getTime()) / 60000
  );
};

export function useSleepLogs(childId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const weekStart = format(subDays(new Date(), 6), "yyyy-MM-dd");

  const todayQuery = useQuery({
    queryKey: queryKeys.sleep.today(childId!, today),
    queryFn: () =>
      sleepService.getByDateRange(childId!, startOfDay(new Date()).toISOString(), endOfDay(new Date()).toISOString()),
    enabled: !!childId,
  });

  const weekQuery = useQuery({
    queryKey: queryKeys.sleep.week(childId!, weekStart),
    queryFn: () =>
      sleepService.getByDateRange(childId!, startOfDay(subDays(new Date(), 6)).toISOString(), endOfDay(new Date()).toISOString()),
    enabled: !!childId,
  });

  const todayLogs = todayQuery.data ?? [];
  const weekLogs = weekQuery.data ?? [];

  const stats: SleepStats = (() => {
    const todayTotal = todayLogs.reduce((sum, l) => sum + calcMinutes(l), 0);
    const nightLogs = todayLogs.filter((l) => l.sleep_type === "night");
    const napLogs = todayLogs.filter((l) => l.sleep_type === "nap");
    const nightTotal = nightLogs.reduce((sum, l) => sum + calcMinutes(l), 0);
    const napTotal = napLogs.reduce((sum, l) => sum + calcMinutes(l), 0);
    const weekTotal = weekLogs.reduce((sum, l) => sum + calcMinutes(l), 0);
    const avgLast7Days = Math.round(weekTotal / 7);
    return { todayTotal, nightTotal, napTotal, napCount: napLogs.length, avgLast7Days };
  })();

  const addMutation = useMutation({
    mutationFn: (input: AddSleepInput) =>
      sleepService.create({
        child_id: childId!,
        logged_by: userId!,
        started_at: input.started_at,
        ended_at: input.ended_at ?? null,
        sleep_type: input.sleep_type,
        quality: input.quality ?? null,
        place: input.place ?? null,
        notes: input.notes ?? null,
      } as CreateSleepInput),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sleep.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, endedAt, quality }: { id: string; endedAt: string; quality?: string }) =>
      sleepService.endSleep(id, endedAt, quality),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sleep.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sleepService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sleep.all(childId!) });
      qc.invalidateQueries({ queryKey: ["summary", childId] });
    },
  });

  const addSleep = async (input: AddSleepInput) => {
    try {
      const data = await addMutation.mutateAsync(input);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const updateSleep = async (id: string, endedAt: string, quality?: string) => {
    try {
      await updateMutation.mutateAsync({ id, endedAt, quality });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deleteSleep = async (id: string) => {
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
    addSleep,
    updateSleep,
    deleteSleep,
    calcMinutes,
    refetch: () => {
      todayQuery.refetch();
      weekQuery.refetch();
    },
  };
}
