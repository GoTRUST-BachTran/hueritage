import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { activitiesService } from "@/services/activities";
import { queryKeys } from "@/lib/queryKeys";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth";
import { format } from "date-fns";
import type { Activity, ActivityLog, DevArea } from "@/lib/database.types";

export function useActivities(childId: string | null, ageMonths: number) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();

  const activitiesQuery = useQuery({
    queryKey: queryKeys.activities.filtered({ ageMonths }),
    queryFn: () => activitiesService.getByAge(ageMonths),
    staleTime: 30 * 60 * 1000, // 30min
  });

  const logsQuery = useQuery({
    queryKey: ["activity-logs", childId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("*")
        .eq("child_id", childId!)
        .order("date", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data as ActivityLog[];
    },
    enabled: !!childId,
  });

  const activities = activitiesQuery.data ?? [];
  const recentLogs = logsQuery.data ?? [];

  const logMutation = useMutation({
    mutationFn: async ({ activity, rating, notes }: { activity: Activity; rating?: number; notes?: string }) => {
      const { data, error } = await supabase
        .from("activity_logs")
        .insert({
          child_id: childId!,
          activity_id: activity.id,
          activity_name: activity.title,
          date: format(new Date(), "yyyy-MM-dd"),
          duration_min: activity.duration_min ?? null,
          rating: rating ?? null,
          notes: notes ?? null,
          logged_by: userId!,
        })
        .select()
        .single();
      if (error) throw error;
      return data as ActivityLog;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activity-logs", childId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("activity_logs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activity-logs", childId] });
    },
  });

  const logActivity = async (activity: Activity, rating?: number, notes?: string) => {
    try {
      const data = await logMutation.mutateAsync({ activity, rating, notes });
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  // Group by dev_area
  const byArea: Partial<Record<DevArea, Activity[]>> = {};
  for (const act of activities) {
    if (!byArea[act.dev_area]) byArea[act.dev_area] = [];
    byArea[act.dev_area]!.push(act);
  }

  return {
    activities,
    recentLogs,
    byArea,
    isLoading: activitiesQuery.isLoading,
    logActivity,
    deleteLog,
    refetch: () => {
      activitiesQuery.refetch();
      logsQuery.refetch();
    },
  };
}
