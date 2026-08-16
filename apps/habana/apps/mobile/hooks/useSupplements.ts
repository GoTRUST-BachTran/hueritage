import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supplementsService } from "@/services/supplements";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";
import { format } from "date-fns";
import type { IntakeStatus } from "@/lib/database.types";

export function useSupplements(childId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");

  const presetsQuery = useQuery({
    queryKey: queryKeys.supplements.presets,
    queryFn: () => supplementsService.getPresets(),
    staleTime: 60 * 60 * 1000, // 1h
  });

  const childQuery = useQuery({
    queryKey: queryKeys.supplements.child(childId!),
    queryFn: () => supplementsService.getChildSupplements(childId!),
    enabled: !!childId,
  });

  const logsQuery = useQuery({
    queryKey: queryKeys.supplements.logs(childId!, today),
    queryFn: () => supplementsService.getLogs(childId!, today),
    enabled: !!childId,
  });

  const activateMutation = useMutation({
    mutationFn: ({ supplementId, customDose }: { supplementId: string; customDose?: string }) =>
      supplementsService.activate(childId!, supplementId, customDose),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.supplements.child(childId!) });
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (supplementId: string) =>
      supplementsService.deactivate(childId!, supplementId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.supplements.child(childId!) });
    },
  });

  const logMutation = useMutation({
    mutationFn: ({ supplementId, status }: { supplementId: string; status: IntakeStatus }) =>
      supplementsService.logIntake(childId!, supplementId, today, status, userId!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.supplements.logs(childId!, today) });
    },
  });

  const activateSupplement = async (supplementId: string, customDose?: string) => {
    try {
      await activateMutation.mutateAsync({ supplementId, customDose });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deactivateSupplement = async (supplementId: string) => {
    try {
      await deactivateMutation.mutateAsync(supplementId);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const logIntake = async (supplementId: string, status: IntakeStatus) => {
    try {
      const data = await logMutation.mutateAsync({ supplementId, status });
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  return {
    presets: presetsQuery.data ?? [],
    childSupplements: childQuery.data ?? [],
    todayLogs: logsQuery.data ?? [],
    isLoading: presetsQuery.isLoading || childQuery.isLoading,
    activateSupplement,
    deactivateSupplement,
    logIntake,
    refetch: () => {
      presetsQuery.refetch();
      childQuery.refetch();
      logsQuery.refetch();
    },
  };
}
