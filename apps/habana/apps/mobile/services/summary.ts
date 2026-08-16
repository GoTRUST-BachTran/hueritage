import { supabase } from "@/lib/supabase";

export interface TodaySummary {
  feedingCount: number;
  sleepLogs: { started_at: string; ended_at: string | null; sleep_type: string }[];
  diaperCount: number;
  supplementsDone: number;
  supplementsTotal: number;
}

export const summaryService = {
  async getTodaySummary(childId: string, date: string): Promise<TodaySummary> {
    const dayStart = `${date}T00:00:00`;
    const dayEnd = `${date}T23:59:59`;

    const [feeding, sleep, diaper, supplements] = await Promise.all([
      supabase
        .from("feeding_logs")
        .select("id", { count: "exact", head: true })
        .eq("child_id", childId)
        .gte("started_at", dayStart)
        .lte("started_at", dayEnd),
      supabase
        .from("sleep_logs")
        .select("started_at, ended_at, sleep_type")
        .eq("child_id", childId)
        .gte("started_at", dayStart)
        .lte("started_at", dayEnd),
      supabase
        .from("diaper_logs")
        .select("id", { count: "exact", head: true })
        .eq("child_id", childId)
        .gte("time", dayStart)
        .lte("time", dayEnd),
      supabase
        .from("supplement_logs")
        .select("status")
        .eq("child_id", childId)
        .eq("date", date),
    ]);

    const supplementData = supplements.data ?? [];
    return {
      feedingCount: feeding.count ?? 0,
      sleepLogs: sleep.data ?? [],
      diaperCount: diaper.count ?? 0,
      supplementsDone: supplementData.filter((s: { status: string }) => s.status === "taken").length,
      supplementsTotal: supplementData.length,
    };
  },
};
