import { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronLeft, Check, Target } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { useMilestones, DEV_AREA_LABELS } from "@/hooks/useMilestones";
import type { MilestoneItem } from "@/hooks/useMilestones";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState, SkeletonList } from "@/components/shared";
import { ProgressRing, Badge, Checkbox, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { DevArea } from "@/lib/database.types";

type Tab = "current" | "upcoming" | "past";

export default function MilestonesScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );
  const {
    currentMilestones,
    upcomingMilestones,
    pastMilestones,
    achievedCount,
    totalRelevant,
    byArea,
    isLoading,
    toggleMilestone,
  } = useMilestones(activeChildId, age.months);

  const [activeTab, setActiveTab] = useState<Tab>("current");

  const handleToggle = async (item: MilestoneItem) => {
    const newAchieved = !item.childMilestone?.achieved;
    Haptics.impactAsync(
      newAchieved ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
    );
    const { error } = await toggleMilestone(item.id, newAchieved);
    if (error) toast.error("Không thể cập nhật");
    else if (newAchieved) toast.success(`Bé đã đạt: ${item.name}`);
  };

  const progress = totalRelevant > 0 ? achievedCount / totalRelevant : 0;

  const tabItems =
    activeTab === "current"
      ? currentMilestones
      : activeTab === "upcoming"
        ? upcomingMilestones
        : pastMilestones;

  const grouped = byArea(tabItems);

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "current", label: `Hiện tại (${age.months}m)`, count: currentMilestones.length },
    { key: "upcoming", label: "Sắp tới", count: upcomingMilestones.length },
    { key: "past", label: "Đã qua", count: pastMilestones.length },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ChevronLeft size={24} color={colors.text.DEFAULT} />
        </Pressable>
        <Text className="font-heading text-h2 text-text flex-1">Mốc phát triển</Text>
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
      >
        {isLoading ? (
          <View className="mt-4">
            <SkeletonList count={5} showStats={false} />
          </View>
        ) : (
        <>
        {/* Progress */}
        <View className="flex-row items-center mt-4 gap-4">
          <ProgressRing progress={progress} size={72} strokeWidth={7}>
            <Text className="font-mono text-small font-bold text-text">
              {achievedCount}/{totalRelevant}
            </Text>
          </ProgressRing>
          <View>
            <Text className="font-body-medium text-body text-text">
              {achievedCount} mốc đã đạt
            </Text>
            <Text className="font-body text-caption text-text-secondary">
              Bé {age.label}
            </Text>
          </View>
        </View>

        {/* Tabs */}
        <View className="flex-row gap-2 mt-4">
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              className={`flex-1 py-2 rounded-lg items-center ${
                activeTab === tab.key
                  ? "bg-primary-100 border border-primary"
                  : "bg-surface border border-border"
              }`}
            >
              <Text
                className={`font-body-medium text-small ${
                  activeTab === tab.key ? "text-primary-dark" : "text-text-secondary"
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Milestones by area */}
        {tabItems.length === 0 ? (
          <EmptyState
            icon={Target}
            title={
              activeTab === "current"
                ? "Không có mốc nào ở tháng này"
                : activeTab === "upcoming"
                  ? "Chưa có mốc sắp tới"
                  : "Chưa có mốc đã qua"
            }
            description="Dữ liệu mốc phát triển sẽ được cập nhật từ seed data WHO/CDC"
          />
        ) : (
          (Object.entries(grouped) as [DevArea, MilestoneItem[]][]).map(
            ([area, items]) => (
              <View key={area} className="mt-4">
                <View className="flex-row items-center mb-3">
                  <Emoji size={18}>{DEV_AREA_LABELS[area].emoji}</Emoji>
                  <Text className="font-heading text-h3 text-text ml-1.5">{DEV_AREA_LABELS[area].label}</Text>
                </View>
                {items.map((item) => (
                  <MilestoneRow
                    key={item.id}
                    item={item}
                    onToggle={() => handleToggle(item)}
                  />
                ))}
              </View>
            )
          )
        )}
        </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function MilestoneRow({
  item,
  onToggle,
}: {
  item: MilestoneItem;
  onToggle: () => void;
}) {
  const achieved = item.childMilestone?.achieved ?? false;

  return (
    <Card padding="md" className="mb-2">
      <View className="flex-row items-center">
        <Checkbox checked={achieved} onChange={() => onToggle()} size="md" />
        <View className="flex-1 ml-3">
          <Text
            className={`font-body text-body ${
              achieved ? "text-text-light line-through" : "text-text"
            }`}
          >
            {item.name}
          </Text>
          {item.description && (
            <Text className="font-body text-small text-text-secondary mt-0.5" numberOfLines={2}>
              {item.description}
            </Text>
          )}
          <Text className="font-body text-small text-text-light mt-0.5">
            {item.expected_month_min}-{item.expected_month_max} tháng
          </Text>
        </View>
        {achieved && item.childMilestone?.achieved_date && (
          <Badge label={item.childMilestone.achieved_date.split("-").reverse().slice(0, 2).join("/")} variant="sage" size="sm" />
        )}
      </View>
    </Card>
  );
}
