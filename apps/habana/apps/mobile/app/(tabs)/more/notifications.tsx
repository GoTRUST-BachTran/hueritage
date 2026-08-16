import { useState, useCallback } from "react";
import {
  View,
  Text,
  Switch,
  Pressable,
  ScrollView,
  RefreshControl,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  Bell,
  BellOff,
  Trash2,
  Check,
  ChevronRight,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useNotifications } from "@/hooks/useNotifications";
import { PageLayout } from "@/components/layout";
import { Card, SectionHeader, EmptyState } from "@/components/shared";
import { Badge, Divider, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { Notification, NotificationSettings } from "@/lib/database.types";

const settingLabels: {
  key: keyof Omit<NotificationSettings, "id" | "user_id">;
  label: string;
  icon: string;
  desc: string;
}[] = [
  { key: "vaccination", label: "Tiêm chủng", icon: "💉", desc: "Nhắc 3 ngày trước + ngày tiêm" },
  { key: "supplement", label: "Vitamin", icon: "💊", desc: "Nhắc uống vitamin hàng ngày" },
  { key: "medicine", label: "Thuốc", icon: "💊", desc: "Nhắc uống thuốc theo lịch" },
  { key: "milestone", label: "Mốc phát triển", icon: "🎯", desc: "Khi bé đến tuổi mốc mới" },
  { key: "weekly_insight", label: "Tổng hợp tuần", icon: "📊", desc: "Mỗi Chủ nhật" },
  { key: "daily_checklist", label: "Checklist", icon: "✅", desc: "Nhắc nếu chưa hoàn thành" },
  { key: "streak_reminder", label: "Nhắc streak", icon: "🔥", desc: "Tối nếu chưa xong checklist" },
  { key: "community", label: "Cộng đồng", icon: "💬", desc: "Câu trả lời cho câu hỏi của bạn" },
];

const notifTypeConfig: Record<string, { emoji: string; route?: string }> = {
  vaccination: { emoji: "💉", route: "/(tabs)/tracker/vaccines" },
  supplement: { emoji: "💊" },
  medicine: { emoji: "💊", route: "/(tabs)/tracker/health" },
  milestone: { emoji: "🎯", route: "/(tabs)/tracker/milestones" },
  weekly_insight: { emoji: "📊", route: "/(tabs)/home" },
  daily_checklist: { emoji: "✅", route: "/(tabs)/tracker/checklist" },
  streak_reminder: { emoji: "🔥", route: "/(tabs)/tracker/checklist" },
  community: { emoji: "💬", route: "/(tabs)/more/community" },
};

type Tab = "inbox" | "settings";

export default function NotificationsScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const {
    notifications,
    settings,
    unreadCount,
    isLoading,
    markAsRead,
    markAllRead,
    toggleSetting,
    deleteNotification,
    clearAll,
    refetch,
  } = useNotifications();

  const [tab, setTab] = useState<Tab>("inbox");
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleNotifPress = async (notif: Notification) => {
    // Mark as read
    if (!notif.read) {
      await markAsRead(notif.id);
    }

    // Deep link
    const config = notifTypeConfig[notif.type];
    const route = (notif.data as any)?.route ?? config?.route;
    if (route) {
      router.push(route as any);
    }
  };

  const handleDelete = (notif: Notification) => {
    Alert.alert("Xoá", "Xoá thông báo này?", [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          await deleteNotification(notif.id);
        },
      },
    ]);
  };

  const handleClearAll = () => {
    Alert.alert("Xoá tất cả", "Xoá toàn bộ thông báo?", [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          await clearAll();
          toast.info("Đã xoá tất cả thông báo");
        },
      },
    ]);
  };

  return (
    <PageLayout
      title="Thông báo"
      showBack
      headerRight={
        unreadCount > 0 ? (
          <Badge label={`${unreadCount}`} variant="coral" size="sm" />
        ) : undefined
      }
    >
      {/* Tabs */}
      <View className="flex-row gap-2 mb-4">
        <Pressable
          onPress={() => setTab("inbox")}
          className={`flex-1 h-9 rounded-full flex-row items-center justify-center ${
            tab === "inbox" ? "bg-primary-100 border border-primary" : "bg-surface border border-border"
          }`}
        >
          <Bell size={16} color={tab === "inbox" ? colors.primary.dark : colors.text.secondary} />
          <Text className={`font-body-medium text-button-sm ml-1.5 ${
            tab === "inbox" ? "text-primary-dark" : "text-text-secondary"
          }`}>
            Hộp thư {unreadCount > 0 ? `(${unreadCount})` : ""}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab("settings")}
          className={`flex-1 h-9 rounded-full items-center justify-center ${
            tab === "settings" ? "bg-primary-100 border border-primary" : "bg-surface border border-border"
          }`}
        >
          <Text className={`font-body-medium text-button-sm ${
            tab === "settings" ? "text-primary-dark" : "text-text-secondary"
          }`}>
            Cài đặt
          </Text>
        </Pressable>
      </View>

      {tab === "settings" ? (
        /* Settings tab */
        <Card padding="sm">
          {settingLabels.map(({ key, label, icon, desc }, i) => (
            <View key={key}>
              <View className="flex-row items-center px-4 py-3">
                <Emoji size={18} style={{ marginRight: 8 }}>{icon}</Emoji>
                <View className="flex-1">
                  <Text className="font-body text-body text-text">{label}</Text>
                  <Text className="font-body text-small text-text-secondary">{desc}</Text>
                </View>
                <Switch
                  value={settings?.[key] ?? true}
                  onValueChange={(v) => { toggleSetting(key, v); }}
                  trackColor={{ false: "#D9CCBC", true: "#F5B843" }}
                  thumbColor="#FFFFFF"
                />
              </View>
              {i < settingLabels.length - 1 && <Divider inset />}
            </View>
          ))}
        </Card>
      ) : (
        /* Inbox tab */
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary.DEFAULT} />
          }
        >
          {/* Actions */}
          {notifications.length > 0 && (
            <View className="flex-row justify-between mb-3">
              {unreadCount > 0 && (
                <Pressable onPress={() => markAllRead()} className="flex-row items-center">
                  <Check size={14} color={colors.sage.dark} />
                  <Text className="font-body text-small text-sage-dark ml-1">Đọc tất cả</Text>
                </Pressable>
              )}
              <Pressable onPress={handleClearAll} className="flex-row items-center ml-auto">
                <Trash2 size={14} color={colors.coral.dark} />
                <Text className="font-body text-small text-coral-dark ml-1">Xoá tất cả</Text>
              </Pressable>
            </View>
          )}

          {notifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="Không có thông báo"
              description="Bạn sẽ nhận thông báo về tiêm chủng, vitamin, mốc phát triển và nhiều hơn nữa"
            />
          ) : (
            <View className="gap-1">
              {notifications.map((notif) => {
                const config = notifTypeConfig[notif.type];
                return (
                  <Pressable
                    key={notif.id}
                    onPress={() => handleNotifPress(notif)}
                    onLongPress={() => handleDelete(notif)}
                    className={`px-4 py-3 rounded-xl ${notif.read ? "bg-transparent" : "bg-primary-50"}`}
                  >
                    <View className="flex-row items-start">
                      <Emoji size={18} style={{ marginRight: 12, marginTop: 2 }}>
                        {config?.emoji ?? "🔔"}
                      </Emoji>
                      <View className="flex-1">
                        <Text className={`font-body-medium text-body ${notif.read ? "text-text-secondary" : "text-text"}`}>
                          {notif.title}
                        </Text>
                        <Text className="font-body text-caption text-text-secondary mt-0.5">
                          {notif.body}
                        </Text>
                        <Text className="font-body text-small text-text-light mt-1">
                          {format(new Date(notif.created_at), "dd/MM HH:mm", { locale: vi })}
                        </Text>
                      </View>
                      {!notif.read && (
                        <View className="w-2.5 h-2.5 rounded-full bg-primary mt-2" />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
    </PageLayout>
  );
}
