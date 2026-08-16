import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { format, startOfDay, endOfDay } from "date-fns";

interface TodaySummary {
  sleepMinutes: number;
  feedingCount: number;
  diaperCount: number;
  supplementsTaken: number;
  supplementsTotal: number;
}

export function useTodaySummary(childId: string | null) {
  const [summary, setSummary] = useState<TodaySummary>({
    sleepMinutes: 0,
    feedingCount: 0,
    diaperCount: 0,
    supplementsTaken: 0,
    supplementsTotal: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const today = format(new Date(), "yyyy-MM-dd");
  const dayStart = startOfDay(new Date()).toISOString();
  const dayEnd = endOfDay(new Date()).toISOString();

  const fetch = useCallback(async () => {
    if (!childId) return;
    setIsLoading(true);

    const [sleepRes, feedRes, diaperRes, suppLogRes, suppActiveRes] = await Promise.all([
      // Sleep: total minutes today
      supabase
        .from("sleep_logs")
        .select("started_at, ended_at")
        .eq("child_id", childId)
        .gte("started_at", dayStart)
        .lte("started_at", dayEnd),
      // Feeding count today
      supabase
        .from("feeding_logs")
        .select("id", { count: "exact" })
        .eq("child_id", childId)
        .gte("started_at", dayStart)
        .lte("started_at", dayEnd),
      // Diaper count today
      supabase
        .from("diaper_logs")
        .select("id", { count: "exact" })
        .eq("child_id", childId)
        .gte("time", dayStart)
        .lte("time", dayEnd),
      // Supplements taken today
      supabase
        .from("supplement_logs")
        .select("id", { count: "exact" })
        .eq("child_id", childId)
        .eq("date", today)
        .eq("status", "taken"),
      // Active supplements count
      supabase
        .from("child_supplements")
        .select("id", { count: "exact" })
        .eq("child_id", childId)
        .eq("is_active", true),
    ]);

    // Calculate total sleep minutes
    let sleepMinutes = 0;
    if (sleepRes.data) {
      for (const log of sleepRes.data) {
        if (log.ended_at) {
          const start = new Date(log.started_at).getTime();
          const end = new Date(log.ended_at).getTime();
          sleepMinutes += Math.round((end - start) / 60000);
        }
      }
    }

    setSummary({
      sleepMinutes,
      feedingCount: feedRes.count ?? 0,
      diaperCount: diaperRes.count ?? 0,
      supplementsTaken: suppLogRes.count ?? 0,
      supplementsTotal: suppActiveRes.count ?? 0,
    });
    setIsLoading(false);
  }, [childId, today]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { summary, isLoading, refetch: fetch };
}
