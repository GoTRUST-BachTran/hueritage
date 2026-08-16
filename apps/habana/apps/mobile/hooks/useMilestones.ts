import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { milestonesService } from "@/services/milestones";
import { queryKeys } from "@/lib/queryKeys";
import type { MilestoneDefinition, ChildMilestone, DevArea } from "@/lib/database.types";

export interface MilestoneItem extends MilestoneDefinition {
  childMilestone?: ChildMilestone;
}

const DEV_AREA_LABELS: Record<DevArea, { label: string; emoji: string }> = {
  gross_motor: { label: "Vận động thô", emoji: "🏃" },
  fine_motor: { label: "Vận động tinh", emoji: "✋" },
  language: { label: "Ngôn ngữ", emoji: "🗣️" },
  cognitive: { label: "Nhận thức", emoji: "🧠" },
  social_emotional: { label: "Xã hội - Cảm xúc", emoji: "🤝" },
  sensory: { label: "Giác quan", emoji: "👁️" },
};

export { DEV_AREA_LABELS };

export function useMilestones(childId: string | null, ageMonths: number) {
  const qc = useQueryClient();

  const defsQuery = useQuery({
    queryKey: ["milestones", "definitions"],
    queryFn: () => milestonesService.getDefinitions(),
    staleTime: 60 * 60 * 1000, // 1h - definitions rarely change
  });

  const childQuery = useQuery({
    queryKey: queryKeys.milestones(childId!),
    queryFn: () => milestonesService.getChildMilestones(childId!),
    enabled: !!childId,
  });

  const definitions = defsQuery.data ?? [];
  const childMilestones = childQuery.data ?? [];

  const toggleMutation = useMutation({
    mutationFn: ({ milestoneId, achieved }: { milestoneId: string; achieved: boolean }) =>
      milestonesService.toggle(childId!, milestoneId, achieved),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.milestones(childId!) });
    },
  });

  const toggleMilestone = async (milestoneId: string, achieved: boolean) => {
    try {
      await toggleMutation.mutateAsync({ milestoneId, achieved });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  // Build items grouped by age relevance
  const relevantMilestones: MilestoneItem[] = definitions
    .filter((d) => d.expected_month_min <= ageMonths + 3)
    .map((d) => ({
      ...d,
      childMilestone: childMilestones.find((cm) => cm.milestone_id === d.id),
    }));

  const currentMilestones = relevantMilestones.filter(
    (m) => m.expected_month_min <= ageMonths && m.expected_month_max >= ageMonths
  );

  const upcomingMilestones = relevantMilestones.filter(
    (m) => m.expected_month_min > ageMonths
  );

  const pastMilestones = relevantMilestones.filter(
    (m) => m.expected_month_max < ageMonths
  );

  const achievedCount = relevantMilestones.filter(
    (m) => m.childMilestone?.achieved
  ).length;

  const byArea = (items: MilestoneItem[]) => {
    const grouped: Partial<Record<DevArea, MilestoneItem[]>> = {};
    for (const item of items) {
      if (!grouped[item.dev_area]) grouped[item.dev_area] = [];
      grouped[item.dev_area]!.push(item);
    }
    return grouped;
  };

  return {
    definitions,
    currentMilestones,
    upcomingMilestones,
    pastMilestones,
    achievedCount,
    totalRelevant: relevantMilestones.length,
    byArea,
    isLoading: defsQuery.isLoading || childQuery.isLoading,
    toggleMilestone,
    refetch: () => {
      defsQuery.refetch();
      childQuery.refetch();
    },
  };
}
