import { supabase } from "@/lib/supabase";
import type { MilestoneDefinition, ChildMilestone } from "@/lib/database.types";

export const milestonesService = {
  async getDefinitions() {
    const { data, error } = await supabase
      .from("milestone_definitions")
      .select("*")
      .order("expected_month_min, sort_order");
    if (error) throw error;
    return data as MilestoneDefinition[];
  },

  async getChildMilestones(childId: string) {
    const { data, error } = await supabase
      .from("child_milestones")
      .select("*, milestone_definitions(*)")
      .eq("child_id", childId);
    if (error) throw error;
    return data as ChildMilestone[];
  },

  async toggle(childId: string, milestoneId: string, achieved: boolean) {
    const { data, error } = await supabase
      .from("child_milestones")
      .upsert(
        {
          child_id: childId,
          milestone_id: milestoneId,
          achieved,
          achieved_date: achieved ? new Date().toISOString().split("T")[0] : null,
        },
        { onConflict: "child_id,milestone_id" }
      )
      .select()
      .single();
    if (error) throw error;
    return data as ChildMilestone;
  },
};
