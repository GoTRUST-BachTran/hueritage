import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vaccinationService, type VaccineWithRecord } from "@/services/vaccination";
import { queryKeys } from "@/lib/queryKeys";
import { format } from "date-fns";
import type { VaccinationStatus } from "@/lib/database.types";

export type VaccineItem = VaccineWithRecord;

export function useVaccination(childId: string | null, birthDate: string | null) {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.vaccination(childId!),
    queryFn: () => vaccinationService.getSchedule(childId!),
    enabled: !!childId,
  });

  const items = query.data ?? [];

  const updateMutation = useMutation({
    mutationFn: ({ vaccineId, updates }: { vaccineId: string; updates: { status?: VaccinationStatus; actual_date?: string; batch_number?: string; location?: string; reaction?: string; notes?: string } }) =>
      vaccinationService.updateRecord(childId!, vaccineId, updates),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.vaccination(childId!) });
    },
  });

  const markDone = async (
    vaccineId: string,
    details?: { actual_date?: string; batch_number?: string; location?: string; reaction?: string }
  ) => {
    try {
      await updateMutation.mutateAsync({
        vaccineId,
        updates: {
          status: "done" as VaccinationStatus,
          actual_date: details?.actual_date ?? format(new Date(), "yyyy-MM-dd"),
          batch_number: details?.batch_number,
          location: details?.location,
          reaction: details?.reaction,
        },
      });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const markSkipped = async (vaccineId: string, notes?: string) => {
    try {
      await updateMutation.mutateAsync({
        vaccineId,
        updates: { status: "skipped" as VaccinationStatus, notes },
      });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const getScheduledDate = (scheduledMonth: number): string | null => {
    if (!birthDate) return null;
    const d = new Date(birthDate);
    d.setMonth(d.getMonth() + scheduledMonth);
    return format(d, "yyyy-MM-dd");
  };

  const today = format(new Date(), "yyyy-MM-dd");
  const doneCount = items.filter((i) => i.record?.status === "done").length;
  const overdueCount = items.filter((i) => {
    if (i.record?.status === "done" || i.record?.status === "skipped") return false;
    const scheduled = getScheduledDate(i.scheduled_month);
    return scheduled ? scheduled < today : false;
  }).length;

  const byMonth = () => {
    const grouped: Record<number, VaccineItem[]> = {};
    for (const item of items) {
      if (!grouped[item.scheduled_month]) grouped[item.scheduled_month] = [];
      grouped[item.scheduled_month].push(item);
    }
    return grouped;
  };

  return {
    items,
    doneCount,
    overdueCount,
    totalCount: items.length,
    byMonth,
    getScheduledDate,
    isLoading: query.isLoading,
    markDone,
    markSkipped,
    refetch: query.refetch,
  };
}
