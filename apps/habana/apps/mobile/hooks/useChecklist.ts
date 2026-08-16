import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth";
import type {
  ChecklistTask,
  ChecklistCompletion,
  Streak,
  Recurrence,
  TaskSource,
  TaskType,
} from "@/lib/database.types";
import { format } from "date-fns";

export interface ChecklistItem extends ChecklistTask {
  completion?: ChecklistCompletion;
}

interface AddTaskInput {
  title: string;
  task_type?: TaskType;
  task_source?: TaskSource;
  source_id?: string;
  scheduled_time?: string;
  recurrence?: Recurrence;
  recurrence_days?: number[];
  one_time_date?: string;
  notes?: string;
}

export function useChecklist(childId: string | null) {
  const { session } = useAuthStore();
  const [tasks, setTasks] = useState<ChecklistItem[]>([]);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const today = format(new Date(), "yyyy-MM-dd");
  const dayOfWeek = new Date().getDay(); // 0=Sun

  const fetchAll = useCallback(async () => {
    if (!childId) return;
    setIsLoading(true);

    // Fetch active tasks
    const { data: tasksData } = await supabase
      .from("checklist_tasks")
      .select("*")
      .eq("child_id", childId)
      .eq("is_active", true)
      .order("sort_order");

    // Filter tasks relevant to today
    const todayTasks = (tasksData ?? []).filter((t) => {
      if (t.task_type === "one_time") return t.one_time_date === today;
      if (!t.recurrence) return true; // daily by default
      if (t.recurrence === "daily") return true;
      if (t.recurrence === "weekdays") return dayOfWeek >= 1 && dayOfWeek <= 5;
      if (t.recurrence === "weekends") return dayOfWeek === 0 || dayOfWeek === 6;
      if (t.recurrence === "custom_days" && t.recurrence_days) {
        return t.recurrence_days.includes(dayOfWeek);
      }
      return true;
    });

    // Fetch today's completions
    const taskIds = todayTasks.map((t) => t.id);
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

    // Merge tasks with completions
    const items: ChecklistItem[] = todayTasks.map((t) => ({
      ...t,
      completion: completions.find((c) => c.task_id === t.id),
    }));

    setTasks(items);

    // Fetch streak
    const { data: streakData } = await supabase
      .from("streaks")
      .select("*")
      .eq("child_id", childId)
      .single();
    setStreak(streakData ?? null);

    setIsLoading(false);
  }, [childId, today, dayOfWeek]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const toggleTask = async (taskId: string, completed: boolean) => {
    if (!childId || !session?.user.id) return { error: "Missing context" };

    if (completed) {
      const { error } = await supabase
        .from("checklist_completions")
        .upsert(
          {
            task_id: taskId,
            child_id: childId,
            date: today,
            completed: true,
            completed_at: new Date().toISOString(),
            completed_by: session.user.id,
          },
          { onConflict: "task_id,child_id,date" }
        );
      if (!error) await updateStreak();
      await fetchAll();
      return { error };
    } else {
      // Uncheck — delete completion
      const { error } = await supabase
        .from("checklist_completions")
        .delete()
        .eq("task_id", taskId)
        .eq("child_id", childId)
        .eq("date", today);
      await fetchAll();
      return { error };
    }
  };

  const addTask = async (input: AddTaskInput) => {
    if (!childId || !session?.user.id) return { error: "Missing context" };

    const maxSort = tasks.length > 0 ? Math.max(...tasks.map((t) => t.sort_order)) : 0;

    const { data, error } = await supabase
      .from("checklist_tasks")
      .insert({
        child_id: childId,
        created_by: session.user.id,
        title: input.title,
        task_type: input.task_type ?? "recurring",
        task_source: input.task_source ?? "custom",
        source_id: input.source_id ?? null,
        scheduled_time: input.scheduled_time ?? null,
        recurrence: input.recurrence ?? "daily",
        recurrence_days: input.recurrence_days ?? null,
        one_time_date: input.one_time_date ?? null,
        notes: input.notes ?? null,
        is_active: true,
        sort_order: maxSort + 1,
      })
      .select()
      .single();

    if (!error) await fetchAll();
    return { data, error };
  };

  const deleteTask = async (taskId: string) => {
    const { error } = await supabase
      .from("checklist_tasks")
      .update({ is_active: false })
      .eq("id", taskId);
    if (!error) await fetchAll();
    return { error };
  };

  const updateStreak = async () => {
    if (!childId) return;

    // Check if all today's tasks are completed
    const allCompleted = tasks.every((t) => t.completion?.completed);
    if (!allCompleted) return;

    if (!streak) return;

    const isConsecutive = streak.last_completed_date === format(
      new Date(Date.now() - 86400000), "yyyy-MM-dd"
    );

    const newCurrent = isConsecutive ? streak.current_streak + 1 : 1;
    const newLongest = Math.max(newCurrent, streak.longest_streak);

    await supabase
      .from("streaks")
      .update({
        current_streak: newCurrent,
        longest_streak: newLongest,
        last_completed_date: today,
      })
      .eq("child_id", childId);
  };

  // Computed values
  const completedCount = tasks.filter((t) => t.completion?.completed).length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  return {
    tasks,
    streak,
    isLoading,
    completedCount,
    totalCount,
    progress,
    toggleTask,
    addTask,
    deleteTask,
    refetch: fetchAll,
  };
}
