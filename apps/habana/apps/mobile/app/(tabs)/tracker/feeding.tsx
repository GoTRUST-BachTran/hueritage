import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Plus,
  Clock,
  Baby,
  Heart,
  Timer,
  Milk,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { useChildren } from "@/hooks/useChildren";
import { useFeedingLogs } from "@/hooks/useFeedingLogs";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, StatCard, SectionHeader, EmptyState, SkeletonList, SwipeToDelete } from "@/components/shared";
import { Badge, Button, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type {
  FeedingLog,
  BreastSide,
  BottleMilkType,
  MealType,
  FoodAmount,
  FoodReaction,
} from "@/lib/database.types";

type FeedType = "breast" | "bottle" | "solid" | "drink";

const feedTypeConfig: Record<FeedType, { emoji: string; label: string }> = {
  breast: { emoji: "🤱", label: "Bú mẹ" },
  bottle: { emoji: "🍼", label: "Bình sữa" },
  solid: { emoji: "🥣", label: "Ăn dặm" },
  drink: { emoji: "🥤", label: "Uống nước" },
};

const breastSideLabels: Record<BreastSide, string> = {
  left: "Trái",
  right: "Phải",
  both: "Cả hai",
};

const mealLabels: Record<MealType, string> = {
  breakfast: "Sáng",
  lunch: "Trưa",
  dinner: "Tối",
  snack: "Ăn vặt",
};

const amountLabels: Record<FoodAmount, { label: string; emoji: string }> = {
  none: { label: "Không ăn", emoji: "🚫" },
  little: { label: "Ít", emoji: "🥄" },
  moderate: { label: "Vừa", emoji: "🍽️" },
  much: { label: "Nhiều", emoji: "😋" },
  all: { label: "Ăn hết", emoji: "🎉" },
};

const reactionLabels: Record<FoodReaction, { label: string; emoji: string }> = {
  like: { label: "Thích", emoji: "😊" },
  neutral: { label: "Bình thường", emoji: "😐" },
  dislike: { label: "Không thích", emoji: "😣" },
};

export default function FeedingScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChildId, setActiveChild } = useChildren();
  const { todayLogs, stats, isLoading, addFeeding, deleteFeeding, refetch } =
    useFeedingLogs(activeChildId);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const [showAdd, setShowAdd] = useState(false);
  const [feedType, setFeedType] = useState<FeedType>("breast");

  // Breast fields
  const [breastSide, setBreastSide] = useState<BreastSide>("both");
  const [durationMin, setDurationMin] = useState("");

  // Bottle fields
  const [amountMl, setAmountMl] = useState("");
  const [milkType, setMilkType] = useState<BottleMilkType>("formula");

  // Solid fields
  const [meal, setMeal] = useState<MealType>("lunch");
  const [foodAmount, setFoodAmount] = useState<FoodAmount | null>(null);
  const [foodReaction, setFoodReaction] = useState<FoodReaction | null>(null);

  const [notes, setNotes] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleQuickFeed = async (type: FeedType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const { error } = await addFeeding({ type });
    if (error) toast.error("Không thể lưu");
    else toast.success(`Đã ghi nhận ${feedTypeConfig[type].label.toLowerCase()}`);
  };

  const handleAddDetailed = async () => {
    setIsAdding(true);
    const { error } = await addFeeding({
      type: feedType,
      breast_side: feedType === "breast" ? breastSide : undefined,
      duration_min: feedType === "breast" && durationMin ? parseInt(durationMin, 10) : undefined,
      amount_ml: feedType === "bottle" && amountMl ? parseInt(amountMl, 10) : undefined,
      milk_type: feedType === "bottle" ? milkType : undefined,
      meal: feedType === "solid" ? meal : undefined,
      food_amount: feedType === "solid" ? (foodAmount ?? undefined) : undefined,
      food_reaction: feedType === "solid" ? (foodReaction ?? undefined) : undefined,
      notes: notes || undefined,
    });
    setIsAdding(false);

    if (error) toast.error("Không thể lưu");
    else {
      toast.success("Đã ghi nhận bữa ăn");
      resetForm();
    }
  };

  const resetForm = () => {
    setShowAdd(false);
    setDurationMin("");
    setAmountMl("");
    setFoodAmount(null);
    setFoodReaction(null);
    setNotes("");
  };

  const handleDelete = async (logId: string) => {
    await deleteFeeding(logId);
    toast.info("Đã xoá");
  };

  const formatMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60}p` : `${m}p`);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-2">
          <Pressable onPress={() => router.back()} className="mr-3">
            <ChevronLeft size={24} color={colors.text.DEFAULT} />
          </Pressable>
          <Text className="font-heading text-h2 text-text flex-1">Bữa ăn</Text>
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
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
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
              <StatCard icon={Baby} value={`${stats.todayTotal}`} label="Tổng bữa" color="peach" />
              <StatCard icon={Heart} value={`${stats.breastCount}`} label="Bú mẹ" color="lilac" />
              <StatCard
                icon={Timer}
                value={stats.totalBreastMin > 0 ? formatMinutes(stats.totalBreastMin) : "--"}
                label="Tổng bú"
                color="sky"
              />
              <StatCard
                icon={Milk}
                value={stats.totalMl > 0 ? `${stats.totalMl}ml` : "--"}
                label="Sữa bình"
                color="mint"
              />
            </ScrollView>
          </View>
          )}

          {/* Quick Add */}
          <View className="mt-6">
            <SectionHeader title="Ghi nhanh" />
            <View className="flex-row gap-3">
              {(Object.entries(feedTypeConfig) as [FeedType, typeof feedTypeConfig.breast][]).map(
                ([type, cfg]) => (
                  <Pressable
                    key={type}
                    onPress={() => handleQuickFeed(type)}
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

                {/* Feed Type */}
                <View className="flex-row gap-2 mb-3">
                  {(Object.entries(feedTypeConfig) as [FeedType, typeof feedTypeConfig.breast][]).map(
                    ([type, cfg]) => (
                      <Pressable
                        key={type}
                        onPress={() => setFeedType(type)}
                        className={`flex-1 py-2 rounded-lg items-center ${
                          feedType === type
                            ? "bg-primary-100 border border-primary"
                            : "bg-surface border border-border"
                        }`}
                      >
                        <Text className="text-small"><Emoji size={12}>{cfg.emoji}</Emoji> {cfg.label}</Text>
                      </Pressable>
                    )
                  )}
                </View>

                {/* Type-specific fields */}
                {feedType === "breast" && (
                  <View className="mb-3">
                    <Text className="font-body text-caption text-text-secondary mb-2">Bên:</Text>
                    <View className="flex-row gap-2 mb-2">
                      {(Object.entries(breastSideLabels) as [BreastSide, string][]).map(
                        ([side, label]) => (
                          <Pressable
                            key={side}
                            onPress={() => setBreastSide(side)}
                            className={`flex-1 py-2 rounded-lg items-center ${
                              breastSide === side
                                ? "bg-lilac-light border border-lilac"
                                : "bg-surface border border-border"
                            }`}
                          >
                            <Text className="text-small">{label}</Text>
                          </Pressable>
                        )
                      )}
                    </View>
                    <TextInput
                      value={durationMin}
                      onChangeText={setDurationMin}
                      placeholder="Thời gian (phút)"
                      placeholderTextColor="#B8AFA6"
                      keyboardType="number-pad"
                      className="font-body text-body text-text bg-surface rounded-lg px-3 py-2"
                    />
                  </View>
                )}

                {feedType === "bottle" && (
                  <View className="mb-3">
                    <View className="flex-row gap-2 mb-2">
                      <Pressable
                        onPress={() => setMilkType("formula")}
                        className={`flex-1 py-2 rounded-lg items-center ${
                          milkType === "formula"
                            ? "bg-peach-light border border-peach"
                            : "bg-surface border border-border"
                        }`}
                      >
                        <Text className="text-small">Công thức</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setMilkType("expressed_breast")}
                        className={`flex-1 py-2 rounded-lg items-center ${
                          milkType === "expressed_breast"
                            ? "bg-lilac-light border border-lilac"
                            : "bg-surface border border-border"
                        }`}
                      >
                        <Text className="text-small">Sữa mẹ vắt</Text>
                      </Pressable>
                    </View>
                    <TextInput
                      value={amountMl}
                      onChangeText={setAmountMl}
                      placeholder="Lượng (ml)"
                      placeholderTextColor="#B8AFA6"
                      keyboardType="number-pad"
                      className="font-body text-body text-text bg-surface rounded-lg px-3 py-2"
                    />
                  </View>
                )}

                {feedType === "solid" && (
                  <View className="mb-3">
                    <Text className="font-body text-caption text-text-secondary mb-2">Bữa:</Text>
                    <View className="flex-row gap-2 mb-3">
                      {(Object.entries(mealLabels) as [MealType, string][]).map(([key, label]) => (
                        <Pressable
                          key={key}
                          onPress={() => setMeal(key)}
                          className={`flex-1 py-2 rounded-lg items-center ${
                            meal === key
                              ? "bg-primary-100 border border-primary"
                              : "bg-surface border border-border"
                          }`}
                        >
                          <Text className="text-small">{label}</Text>
                        </Pressable>
                      ))}
                    </View>

                    <Text className="font-body text-caption text-text-secondary mb-2">Lượng ăn:</Text>
                    <View className="flex-row flex-wrap gap-2 mb-3">
                      {(Object.entries(amountLabels) as [FoodAmount, typeof amountLabels.none][]).map(
                        ([key, cfg]) => (
                          <Pressable
                            key={key}
                            onPress={() => setFoodAmount(foodAmount === key ? null : key)}
                            className={`px-3 py-1.5 rounded-full ${
                              foodAmount === key
                                ? "bg-primary-100 border border-primary"
                                : "bg-surface border border-border"
                            }`}
                          >
                            <Text className="text-small"><Emoji size={12}>{cfg.emoji}</Emoji> {cfg.label}</Text>
                          </Pressable>
                        )
                      )}
                    </View>

                    <Text className="font-body text-caption text-text-secondary mb-2">Phản ứng:</Text>
                    <View className="flex-row gap-2 mb-2">
                      {(Object.entries(reactionLabels) as [FoodReaction, typeof reactionLabels.like][]).map(
                        ([key, cfg]) => (
                          <Pressable
                            key={key}
                            onPress={() => setFoodReaction(foodReaction === key ? null : key)}
                            className={`flex-1 py-2 rounded-lg items-center ${
                              foodReaction === key
                                ? "bg-primary-100 border border-primary"
                                : "bg-surface border border-border"
                            }`}
                          >
                            <Text className="text-small"><Emoji size={12}>{cfg.emoji}</Emoji> {cfg.label}</Text>
                          </Pressable>
                        )
                      )}
                    </View>
                  </View>
                )}

                {/* Notes */}
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Ghi chú (tuỳ chọn)"
                  placeholderTextColor="#B8AFA6"
                  className="font-body text-body text-text bg-surface rounded-lg px-3 py-2 mb-3"
                />

                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Button variant="secondary" size="sm" label="Huỷ" onPress={resetForm} />
                  </View>
                  <View className="flex-1">
                    <Button size="sm" label="Lưu" loading={isAdding} onPress={handleAddDetailed} />
                  </View>
                </View>
              </Card>
            </View>
          ) : (
            <Pressable
              onPress={() => setShowAdd(true)}
              className="flex-row items-center justify-center mt-4 py-3 bg-peach-light/50 rounded-xl"
            >
              <Plus size={20} color={colors.peach.dark} />
              <Text className="font-body-medium text-button-sm text-peach-dark ml-2">
                Ghi chi tiết
              </Text>
            </Pressable>
          )}

          {/* Today's Logs */}
          <View className="mt-6">
            <SectionHeader title={`Hôm nay (${todayLogs.length})`} />
            {todayLogs.length === 0 ? (
              <EmptyState
                icon={Baby}
                title="Chưa có bữa ăn"
                description="Ghi nhận bữa ăn đầu tiên của bé hôm nay"
              />
            ) : (
              todayLogs.map((log) => (
                <FeedingRow key={log.id} log={log} onDelete={() => handleDelete(log.id)} />
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Feeding Row ─────────────────────────────────────────

function FeedingRow({ log, onDelete }: { log: FeedingLog; onDelete: () => void }) {
  const cfg = feedTypeConfig[log.type as FeedType] ?? feedTypeConfig.breast;

  const details: string[] = [];
  if (log.type === "breast") {
    if (log.breast_side) details.push(breastSideLabels[log.breast_side]);
    if (log.duration_min) details.push(`${log.duration_min}p`);
  }
  if (log.type === "bottle") {
    if (log.amount_ml) details.push(`${log.amount_ml}ml`);
    if (log.milk_type) details.push(log.milk_type === "formula" ? "Công thức" : "Sữa mẹ vắt");
  }
  if (log.type === "solid") {
    if (log.meal) details.push(mealLabels[log.meal]);
    if (log.food_amount) details.push(amountLabels[log.food_amount]?.label ?? "");
  }

  return (
    <SwipeToDelete onDelete={onDelete} style={{ marginBottom: 8 }}>
      <Card padding="md">
        <View className="flex-row items-center">
          <Emoji size={24} style={{ marginRight: 12 }}>{cfg.emoji}</Emoji>
          <View className="flex-1">
            <Text className="font-body-medium text-body text-text">{cfg.label}</Text>
            <View className="flex-row items-center gap-1">
              <Text className="font-body text-caption text-text-secondary">
                {format(new Date(log.started_at), "HH:mm")}
              </Text>
              {details.length > 0 && (
                <Text className="font-body text-caption text-text-secondary">
                  {" · "}{details.join(" · ")}
                </Text>
              )}
            </View>
          </View>

          {log.food_reaction && (
            <Emoji size={16} style={{ marginRight: 8 }}>
              {reactionLabels[log.food_reaction]?.emoji ?? ""}
            </Emoji>
          )}
        </View>
      </Card>
    </SwipeToDelete>
  );
}
