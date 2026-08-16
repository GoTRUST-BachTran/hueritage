import { supabase } from "@/lib/supabase";
import type { ChecklistTask, ChecklistCompletion, Streak } from "@/lib/database.types";

export interface ChecklistItem extends ChecklistTask {
  completion?: ChecklistCompletion;
}

export const checklistService = {
  async getTodayTasks(childId: string, today: string, dayOfWeek: number) {
    // Fetch active tasks
    const { data: tasks, error } = await supabase
      .from("checklist_tasks")
      .select("*")
      .eq("child_id", childId)
      .eq("is_active", true)
      .order("sort_order");
    if (error) throw error;

    // Filter tasks relevant to today
    const todayTasks = (tasks ?? []).filter((t: ChecklistTask) => {
      if (t.task_type === "one_time") return t.one_time_date === today;
      if (!t.recurrence) return true;
      if (t.recurrence === "daily") return true;
      if (t.recurrence === "weekdays") return dayOfWeek >= 1 && dayOfWeek <= 5;
      if (t.recurrence === "weekends") return dayOfWeek === 0 || dayOfWeek === 6;
      if (t.recurrence === "custom_days" && t.recurrence_days) {
        return t.recurrence_days.includes(dayOfWeek);
      }
      return true;
    });

    // Fetch today's completions
    const taskIds = todayTasks.map((t: ChecklistTask) => t.id);
    let completions: ChecklistCompletion[] = [];
    if (taskIds.length > 0) {
      const { data: compData } = await supabase
        .from("checklist_completions")
        .select("*")
        .eq("child_id", childId)
        .eq("date", today)
        .in("task_id", taskIds);
      completions = compData ?? [];
    }

    // Merge
    return todayTasks.map((t: ChecklistTask) => ({
      ...t,
      completion: completions.find((c) => c.task_id === t.id),
    })) as ChecklistItem[];
  },

  async getStreak(childId: string) {
    const { data, error } = await supabase
      .from("streaks")
      .select("*")
      .eq("child_id", childId)
      .single();
    if (error && error.code !== "PGRST116") throw error; // PGRST116 = no rows
    return data as Streak | null;
  },

  async toggleCompletion(childId: string, taskId: string, date: string, completed: boolean, userId: string) {
    if (completed) {
      const { error } = await supabase
        .from("checklist_completions")
        .upsert(
          {
            task_id: taskId,
            child_id: childId,
            date,
            completed: true,
            completed_at: new Date().toISOString(),
            completed_by: userId,
          },
          { onConflict: "task_id,child_id,date" }
        );
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("checklist_completions")
        .delete()
        .eq("task_id", taskId)
        .eq("child_id", childId)
        .eq("date", date);
      if (error) throw error;
    }
  },

  async addTask(input: {
    child_id: string;
    created_by: string;
    title: string;
    task_type?: string;
    task_source?: string;
    recurrence?: string;
    scheduled_time?: string;
    sort_order: number;
  }) {
    const { data, error } = await supabase
      .from("checklist_tasks")
      .insert({
        ...input,
        task_type: input.task_type ?? "recurring",
        task_source: input.task_source ?? "custom",
        recurrence: input.recurrence ?? "daily",
        is_active: true,
      })
      .select()
      .single();
    if (error) throw error;
    return data as ChecklistTask;
  },

  async deactivateTask(taskId: string) {
    const { error } = await supabase
      .from("checklist_tasks")
      .update({ is_active: false })
      .eq("id", taskId);
    if (error) throw error;
  },

  async updateStreak(childId: string, streak: Streak, today: string, yesterday: string) {
    const isConsecutive = streak.last_completed_date === yesterday;
    const newCurrent = isConsecutive ? streak.current_streak + 1 : 1;
    const newLongest = Math.max(newCurrent, streak.longest_streak);

    const { error } = await supabase
      .from("streaks")
      .update({ current_streak: newCurrent, longest_streak: newLongest, last_completed_date: today })
      .eq("child_id", childId);
    if (error) throw error;
  },
};
