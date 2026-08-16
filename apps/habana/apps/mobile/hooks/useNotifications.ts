import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationsService } from "@/services/notifications";
import { queryKeys } from "@/lib/queryKeys";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth";
import type { Notification, NotificationSettings } from "@/lib/database.types";

export function useNotifications() {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();

  const notifsQuery = useQuery({
    queryKey: queryKeys.notifications(userId!),
    queryFn: () => notificationsService.getAll(userId!),
    enabled: !!userId,
  });

  const settingsQuery = useQuery({
    queryKey: ["notification-settings", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notification_settings")
        .select("*")
        .eq("user_id", userId!)
        .single();
      if (error) throw error;
      return data as NotificationSettings;
    },
    enabled: !!userId,
  });

  const notifications = notifsQuery.data ?? [];
  const settings = settingsQuery.data ?? null;
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Real-time subscription for new notifications
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          qc.invalidateQueries({ queryKey: queryKeys.notifications(userId) });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, qc]);

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications(userId!) });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsService.markAllRead(userId!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications(userId!) });
    },
  });

  const markAsRead = async (id: string) => {
    try {
      await markReadMutation.mutateAsync(id);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const markAllRead = async () => {
    try {
      await markAllReadMutation.mutateAsync();
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const toggleSetting = async (key: keyof Omit<NotificationSettings, "id" | "user_id">, value: boolean) => {
    if (!userId || !settings) return { error: "No settings" };
    try {
      const { error } = await supabase
        .from("notification_settings")
        .update({ [key]: value })
        .eq("user_id", userId);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["notification-settings", userId] });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      const { error } = await supabase.from("notifications").delete().eq("id", id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: queryKeys.notifications(userId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const clearAll = async () => {
    try {
      const { error } = await supabase.from("notifications").delete().eq("user_id", userId!);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: queryKeys.notifications(userId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    notifications,
    settings,
    unreadCount,
    isLoading: notifsQuery.isLoading,
    markAsRead,
    markAllRead,
    toggleSetting,
    deleteNotification,
    clearAll,
    refetch: () => {
      notifsQuery.refetch();
      settingsQuery.refetch();
    },
  };
}
