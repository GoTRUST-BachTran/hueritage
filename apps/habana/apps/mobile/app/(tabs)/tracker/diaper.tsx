import { useState, useCallback } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Plus,
  AlertTriangle,
  Pin,
  Droplets,
  CircleDot,
  BarChart3,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { useChildren } from "@/hooks/useChildren";
import { useDiaperLogs } from "@/hooks/useDiaperLogs";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, StatCard, SectionHeader, EmptyState, SkeletonList, SwipeToDelete } from "@/components/shared";
import { Badge, Button, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { DiaperLog, DiaperType, StoolColor, StoolConsistency } from "@/lib/database.types";

const diaperTypeConfig: Record<DiaperType, { emoji: string; label: string; color: string }> = {
  wet: { emoji: "💧", label: "Ướt", color: "sky" },
  dirty: { emoji: "💩", label: "Bẩn", color: "peach" },
  both: { emoji: "💧💩", label: "Cả hai", color: "lilac" },
};

const stoolColorLabels: Record<StoolColor, { label: string; emoji: string; alert?: boolean }> = {
  yellow: { label: "Vàng", emoji: "🟡" },
  green: { label: "Xanh", emoji: "🟢" },
  brown: { label: "Nâu", emoji: "🟤" },
  black: { label: "Đen", emoji: "⚫", alert: true },
  white: { label: "Trắng", emoji: "⚪", alert: true },
  red: { label: "Đỏ", emoji: "🔴", alert: true },
};

const consistencyLabels: Record<StoolConsistency, string> = {
  liquid: "Lỏng",
  soft: "Mềm",
  hard: "Cứng",
  seedy: "Hạt nhỏ",
};

export default function DiaperScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChildId, setActiveChild } = useChildren();
  const { todayLogs, stats, alerts, isLoading, addDiaper, deleteDiaper, refetch } =
    useDiaperLogs(activeChildId);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const [showAdd, setShowAdd] = useState(false);
  const [selectedType, setSelectedType] = useState<DiaperType | null>(null);
  const [selectedColor, setSelectedColor] = useState<StoolColor | null>(null);
  const [selectedConsistency, setSelectedConsistency] = useState<StoolConsistency | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleQuickAdd = async (type: DiaperType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const { error } = await addDiaper({ diaper_type: type });
    if (error) toast.error("Không thể lưu");
    else toast.success(`Đã ghi nhận tã ${diaperTypeConfig[type].label.toLowerCase()}`);
  };

  const handleAddDetailed = async () => {
    if (!selectedType) return;
    setIsAdding(true);
    const { error } = await addDiaper({
      diaper_type: selectedType,
      stool_color: selectedColor ?? undefined,
      stool_consistency: selectedConsistency ?? undefined,
    });
    setIsAdding(false);

    if (error) toast.error("Không thể lưu");
    else {
      toast.success("Đã ghi nhận");
      resetForm();
    }
  };

  const resetForm = () => {
    setShowAdd(false);
    setSelectedType(null);
    setSelectedColor(null);
    setSelectedConsistency(null);
  };

  const handleDelete = async (logId: string) => {
    await deleteDiaper(logId);
    toast.info("Đã xoá");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ChevronLeft size={24} color={colors.text.DEFAULT} />
        </Pressable>
        <Text className="font-heading text-h2 text-text flex-1">Tã & vệ sinh</Text>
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
        {/* Alerts */}
        {(alerts.lowWet || alerts.abnormalColor) && (
          <View className="mt-4">
            {alerts.lowWet && (
              <View className="flex-row items-center bg-coral-light rounded-xl p-3 mb-2">
                <AlertTriangle size={18} color="#D4564A" />
                <Text className="font-body text-caption text-coral-dark ml-2 flex-1">
                  Ít tã ướt hôm nay (dưới 4). Kiểm tra bé có đủ nước không.
                </Text>
              </View>
            )}
            {alerts.abnormalColor && (
              <View className="flex-row items-center bg-coral-light rounded-xl p-3 mb-2">
                <AlertTriangle size={18} color="#D4564A" />
                <Text className="font-body text-caption text-coral-dark ml-2 flex-1">
                  Phát hiện màu phân bất thường. Nên tham khảo ý kiến bác sĩ.
                </Text>
              </View>
            )}
          </View>
        )}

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
            <StatCard icon={Pin} value={`${stats.todayTotal}`} label="Tổng hôm nay" color="sage" />
            <StatCard icon={Droplets} value={`${stats.wetCount}`} label="Ướt" color="sky" />
            <StatCard icon={CircleDot} value={`${stats.dirtyCount}`} label="Bẩn" color="peach" />
            <StatCard icon={BarChart3} value={`${stats.avgLast7Days}/ngày`} label="TB 7 ngày" color="mint" />
          </ScrollView>
        </View>
        )}

        {/* Quick Add */}
        <View className="mt-6">
          <SectionHeader title="Ghi nhanh" />
          <View className="flex-row gap-3">
            {(Object.entries(diaperTypeConfig) as [DiaperType, typeof diaperTypeConfig.wet][]).map(
              ([type, cfg]) => (
                <Pressable
                  key={type}
                  onPress={() => handleQuickAdd(type)}
                  className="flex-1 bg-surface rounded-xl py-4 items-center"
                >
                  <Emoji size={24}>{cfg.emoji}</Emoji>
                  <Text className="font-body-medium text-caption text-text mt-1">
                    {cfg.label}
                  </Text>
                </Pressable>
              )
            )}
          </View>
        </View>

        {/* Detailed Add */}
        {showAdd ? (
          <View className="mt-4">
            <Card padding="md">
              <Text className="font-body-medium text-body text-text mb-3">
                Ghi chi tiết
              </Text>

              {/* Type */}
              <View className="flex-row gap-2 mb-3">
                {(Object.entries(diaperTypeConfig) as [DiaperType, typeof diaperTypeConfig.wet][]).map(
                  ([type, cfg]) => (
                    <Pressable
                      key={type}
                      onPress={() => setSelectedType(type)}
                      className={`flex-1 py-2 rounded-lg items-center ${
                        selectedType === type
                          ? "bg-primary-100 border border-primary"
                          : "bg-surface border border-border"
                      }`}
                    >
                      <Text><Emoji size={14}>{cfg.emoji}</Emoji> {cfg.label}</Text>
                    </Pressable>
                  )
                )}
              </View>

              {/* Stool Color */}
              {(selectedType === "dirty" || selectedType === "both") && (
                <>
                  <Text className="font-body text-caption text-text-secondary mb-2">
                    Màu phân:
                  </Text>
                  <View className="flex-row flex-wrap gap-2 mb-3">
                    {(Object.entries(stoolColorLabels) as [StoolColor, typeof stoolColorLabels.yellow][]).map(
                      ([color, cfg]) => (
                        <Pressable
                          key={color}
                          onPress={() => setSelectedColor(selectedColor === color ? null : color)}
                          className={`px-3 py-1.5 rounded-full ${
                            selectedColor === color
                              ? cfg.alert
                                ? "bg-coral-light border border-coral"
                                : "bg-primary-100 border border-primary"
                              : "bg-surface border border-border"
                          }`}
                        >
                          <Text className="text-small">
                            <Emoji size={12}>{cfg.emoji}</Emoji> {cfg.label}
                          </Text>
                        </Pressable>
                      )
                    )}
                  </View>

                  {/* Consistency */}
                  <Text className="font-body text-caption text-text-secondary mb-2">
                    Độ đặc:
                  </Text>
                  <View className="flex-row flex-wrap gap-2 mb-3">
                    {(Object.entries(consistencyLabels) as [StoolConsistency, string][]).map(
                      ([key, label]) => (
                        <Pressable
                          key={key}
                          onPress={() =>
                            setSelectedConsistency(selectedConsistency === key ? null : key)
                          }
                          className={`px-3 py-1.5 rounded-full ${
                            selectedConsistency === key
                              ? "bg-primary-100 border border-primary"
                              : "bg-surface border border-border"
                          }`}
                        >
                          <Text className="text-small">{label}</Text>
                        </Pressable>
                      )
                    )}
                  </View>
                </>
              )}

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Button variant="secondary" size="sm" label="Huỷ" onPress={resetForm} />
                </View>
                <View className="flex-1">
                  <Button
                    size="sm"
                    label="Lưu"
                    loading={isAdding}
                    onPress={handleAddDetailed}
                    disabled={!selectedType}
                  />
                </View>
              </View>
            </Card>
          </View>
        ) : (
          <Pressable
            onPress={() => setShowAdd(true)}
            className="flex-row items-center justify-center mt-4 py-3 bg-sage-light/50 rounded-xl"
          >
            <Plus size={20} color={colors.sage.dark} />
            <Text className="font-body-medium text-button-sm text-sage-dark ml-2">
              Ghi chi tiết
            </Text>
          </Pressable>
        )}

        {/* Today's Logs */}
        <View className="mt-6">
          <SectionHeader title={`Hôm nay (${todayLogs.length})`} />
          {todayLogs.length === 0 ? (
            <EmptyState
              icon={Pin}
              title="Chưa có ghi nhận"
              description="Ghi nhận lần thay tã đầu tiên hôm nay"
            />
          ) : (
            todayLogs.map((log) => (
              <DiaperRow key={log.id} log={log} onDelete={() => handleDelete(log.id)} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Diaper Row ──────────────────────────────────────────

function DiaperRow({ log, onDelete }: { log: DiaperLog; onDelete: () => void }) {
  const cfg = diaperTypeConfig[log.diaper_type] ?? diaperTypeConfig.wet;

  return (
    <SwipeToDelete onDelete={onDelete} style={{ marginBottom: 8 }}>
      <Card padding="md">
        <View className="flex-row items-center">
          <Emoji size={24} style={{ marginRight: 12 }}>{cfg.emoji}</Emoji>
          <View className="flex-1">
            <Text className="font-body-medium text-body text-text">
              {cfg.label}
            </Text>
            <View className="flex-row items-center gap-2">
              <Text className="font-body text-caption text-text-secondary">
                {format(new Date(log.time), "HH:mm")}
              </Text>
              {log.stool_color && (
                <Badge
                  label={stoolColorLabels[log.stool_color]?.label ?? log.stool_color}
                  variant={stoolColorLabels[log.stool_color]?.alert ? "coral" : "neutral"}
                  size="sm"
                />
              )}
              {log.stool_consistency && (
                <Badge label={consistencyLabels[log.stool_consistency] ?? ""} size="sm" />
              )}
            </View>
          </View>
        </View>
      </Card>
    </SwipeToDelete>
  );
}
