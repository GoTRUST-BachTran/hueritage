import { useState, useCallback } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Moon,
  Sun,
  Clock,
  Plus,
  TrendingUp,
  BedDouble,
  BarChart3,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { useChildren } from "@/hooks/useChildren";
import { useSleepLogs } from "@/hooks/useSleepLogs";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, StatCard, SectionHeader, EmptyState, SkeletonList, SwipeToDelete } from "@/components/shared";
import { Badge, Button, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { SleepLog, SleepType, SleepQuality } from "@/lib/database.types";

function formatMin(m: number): string {
  const h = Math.floor(m / 60);
  const min = m % 60;
  if (h === 0) return `${min}p`;
  return min > 0 ? `${h}h${min.toString().padStart(2, "0")}` : `${h}h`;
}

const qualityLabels: Record<SleepQuality, { label: string; emoji: string }> = {
  good: { label: "Ngon giấc", emoji: "😊" },
  normal: { label: "Bình thường", emoji: "😐" },
  hard: { label: "Khó ngủ", emoji: "😣" },
  fussy: { label: "Quấy khóc", emoji: "😫" },
};

export default function SleepScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChildId, setActiveChild } = useChildren();
  const { todayLogs, stats, isLoading, addSleep, deleteSleep, calcMinutes, refetch } =
    useSleepLogs(activeChildId);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const [showAdd, setShowAdd] = useState(false);
  const [addType, setAddType] = useState<SleepType>("nap");
  const [addQuality, setAddQuality] = useState<SleepQuality | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleQuickNap = async (minutes: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const ended = new Date();
    const started = new Date(ended.getTime() - minutes * 60000);
    setIsAdding(true);
    const { error } = await addSleep({
      started_at: started.toISOString(),
      ended_at: ended.toISOString(),
      sleep_type: "nap",
      quality: addQuality ?? undefined,
    });
    setIsAdding(false);
    if (error) toast.error("Không thể lưu");
    else toast.success(`Đã ghi nhận ngủ ${minutes} phút`);
  };

  const handleAddManual = async () => {
    // Quick add: assume 30 min nap or 8h night just ended
    const minutes = addType === "night" ? 480 : 30;
    const ended = new Date();
    const started = new Date(ended.getTime() - minutes * 60000);
    setIsAdding(true);
    const { error } = await addSleep({
      started_at: started.toISOString(),
      ended_at: ended.toISOString(),
      sleep_type: addType,
      quality: addQuality ?? undefined,
    });
    setIsAdding(false);
    if (error) toast.error("Không thể lưu");
    else {
      toast.success("Đã thêm giấc ngủ");
      setShowAdd(false);
      setAddQuality(null);
    }
  };

  const handleDelete = async (logId: string) => {
    await deleteSleep(logId);
    toast.info("Đã xoá");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ChevronLeft size={24} color={colors.text.DEFAULT} />
        </Pressable>
        <Text className="font-heading text-h2 text-text flex-1">Giấc ngủ</Text>
        <Pressable
          onPress={() => router.push("/(modals)/sleep-timer")}
          className="bg-sky-light rounded-full px-4 py-2 flex-row items-center"
        >
          <Clock size={16} color={colors.sky.dark} />
          <Text className="font-body-medium text-button-sm text-sky-dark ml-1.5">
            Timer
          </Text>
        </Pressable>
      </View>

      <View className="px-5">
        <ChildSwitcher
          children={children}
          activeChildId={activeChildId}
          onSwitch={setActiveChild}
        />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary.DEFAULT} />
        }
      >
        {/* Stats */}
        {isLoading ? (
          <View className="mt-4">
            <SkeletonList count={3} showStats />
          </View>
        ) : (
        <View className="mt-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-3"
          >
            <StatCard
              icon={BedDouble}
              value={formatMin(stats.todayTotal)}
              label="Tổng hôm nay"
              color="sky"
            />
            <StatCard
              icon={Moon}
              value={formatMin(stats.nightTotal)}
              label="Giấc đêm"
              color="lilac"
            />
            <StatCard
              icon={Sun}
              value={`${stats.napCount} giấc`}
              label="Giấc ngày"
              color="peach"
            />
            <StatCard
              icon={BarChart3}
              value={formatMin(stats.avgLast7Days)}
              label="TB 7 ngày"
              color="mint"
            />
          </ScrollView>
        </View>
        )}

        {/* Quick Nap */}
        <View className="mt-6">
          <SectionHeader title="Ghi nhanh giấc ngày" />
          <View className="flex-row gap-3">
            {[15, 30, 45, 60].map((m) => (
              <Pressable
                key={m}
                onPress={() => handleQuickNap(m)}
                className="flex-1 bg-sky-light rounded-xl py-3 items-center"
              >
                <Text className="font-body-medium text-button-sm text-sky-dark">
                  {m}p
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Add Manual */}
        {showAdd ? (
          <View className="mt-4">
            <Card padding="md">
              <Text className="font-body-medium text-body text-text mb-3">
                Thêm giấc ngủ
              </Text>
              {/* Type selection */}
              <View className="flex-row gap-3 mb-3">
                <Pressable
                  onPress={() => setAddType("nap")}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    addType === "nap" ? "bg-peach-light border border-peach" : "bg-surface"
                  }`}
                >
                  <Sun size={18} color={addType === "nap" ? colors.peach.dark : "#B8AFA6"} />
                  <Text className="font-body text-caption mt-1">Giấc ngày</Text>
                </Pressable>
                <Pressable
                  onPress={() => setAddType("night")}
                  className={`flex-1 py-2 rounded-lg items-center ${
                    addType === "night" ? "bg-lilac-light border border-lilac" : "bg-surface"
                  }`}
                >
                  <Moon size={18} color={addType === "night" ? colors.lilac.dark : "#B8AFA6"} />
                  <Text className="font-body text-caption mt-1">Giấc đêm</Text>
                </Pressable>
              </View>

              {/* Quality */}
              <Text className="font-body text-caption text-text-secondary mb-2">
                Chất lượng:
              </Text>
              <View className="flex-row gap-2 mb-3">
                {(Object.keys(qualityLabels) as SleepQuality[]).map((q) => (
                  <Pressable
                    key={q}
                    onPress={() => setAddQuality(addQuality === q ? null : q)}
                    className={`px-3 py-1.5 rounded-full ${
                      addQuality === q ? "bg-primary-100 border border-primary" : "bg-surface border border-border"
                    }`}
                  >
                    <Text className="text-small">
                      <Emoji size={12}>{qualityLabels[q].emoji}</Emoji> {qualityLabels[q].label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    label="Huỷ"
                    onPress={() => setShowAdd(false)}
                  />
                </View>
                <View className="flex-1">
                  <Button
                    size="sm"
                    label="Lưu"
                    loading={isAdding}
                    onPress={handleAddManual}
                  />
                </View>
              </View>
            </Card>
          </View>
        ) : (
          <Pressable
            onPress={() => setShowAdd(true)}
            className="flex-row items-center justify-center mt-4 py-3 bg-sky-light/50 rounded-xl"
          >
            <Plus size={20} color={colors.sky.dark} />
            <Text className="font-body-medium text-button-sm text-sky-dark ml-2">
              Thêm thủ công
            </Text>
          </Pressable>
        )}

        {/* Today's Logs */}
        <View className="mt-6">
          <SectionHeader title={`Hôm nay (${todayLogs.length})`} />
          {todayLogs.length === 0 ? (
            <EmptyState
              icon={BedDouble}
              title="Chưa có giấc ngủ"
              description="Ghi nhận giấc ngủ đầu tiên của bé hôm nay"
            />
          ) : (
            todayLogs.map((log) => (
              <SleepRow
                key={log.id}
                log={log}
                minutes={calcMinutes(log)}
                onDelete={() => handleDelete(log.id)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Sleep Row ───────────────────────────────────────────

function SleepRow({
  log,
  minutes,
  onDelete,
}: {
  log: SleepLog;
  minutes: number;
  onDelete: () => void;
}) {
  const isNight = log.sleep_type === "night";
  const timeStr = `${format(new Date(log.started_at), "HH:mm")}${
    log.ended_at ? ` → ${format(new Date(log.ended_at), "HH:mm")}` : " (đang ngủ)"
  }`;

  return (
    <SwipeToDelete onDelete={onDelete} title="Xoá" message="Xoá giấc ngủ này?" style={{ marginBottom: 8 }}>
      <Card padding="md">
        <View className="flex-row items-center">
          <View
            className={`w-10 h-10 rounded-full items-center justify-center ${
              isNight ? "bg-lilac-light" : "bg-peach-light"
            }`}
          >
            {isNight ? (
              <Moon size={20} color="#7B6BA4" />
            ) : (
              <Sun size={20} color="#D4824A" />
            )}
          </View>

          <View className="flex-1 ml-3">
            <Text className="font-body-medium text-body text-text">
              {isNight ? "Giấc đêm" : "Giấc ngày"} — {formatMin(minutes)}
            </Text>
            <Text className="font-body text-caption text-text-secondary">
              {timeStr}
            </Text>
          </View>

          {log.quality && (
            <Badge
              label={qualityLabels[log.quality as keyof typeof qualityLabels]?.label ?? ""}
              variant={log.quality === "good" ? "sage" : log.quality === "fussy" ? "coral" : "neutral"}
              size="sm"
            />
          )}
        </View>
      </Card>
    </SwipeToDelete>
  );
}
