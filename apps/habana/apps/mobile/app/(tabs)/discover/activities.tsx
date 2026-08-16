import { useState } from "react";
import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Star,
  Clock,
  Check,
  Target,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { useActivities } from "@/hooks/useActivities";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState, SkeletonList } from "@/components/shared";
import { Badge, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { Activity, DevArea } from "@/lib/database.types";

const areaConfig: Record<DevArea, { label: string; emoji: string; badge: "sky" | "sage" | "coral" | "peach" | "lilac" | "mint" }> = {
  gross_motor: { label: "Vận động thô", emoji: "🏃", badge: "coral" },
  fine_motor: { label: "Vận động tinh", emoji: "✋", badge: "peach" },
  cognitive: { label: "Nhận thức", emoji: "🧠", badge: "sky" },
  language: { label: "Ngôn ngữ", emoji: "💬", badge: "lilac" },
  social_emotional: { label: "Xã hội", emoji: "🤝", badge: "sage" },
  sensory: { label: "Giác quan", emoji: "👁️", badge: "mint" },
};

const areaOrder: DevArea[] = ["gross_motor", "fine_motor", "cognitive", "language", "social_emotional", "sensory"];

export default function ActivitiesScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );

  const { byArea, recentLogs, isLoading, logActivity } = useActivities(activeChildId, age.months);
  const [selectedArea, setSelectedArea] = useState<DevArea | "all">("all");

  const handleLog = async (activity: Activity) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { error } = await logActivity(activity);
    if (error) toast.error("Không thể ghi nhận");
    else toast.success(`Đã ghi: ${activity.title}`);
  };

  const areas = areaOrder.filter((a) => byArea[a] && byArea[a]!.length > 0);
  const filteredAreas = selectedArea === "all" ? areas : areas.filter((a) => a === selectedArea);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ChevronLeft size={24} color={colors.text.DEFAULT} />
        </Pressable>
        <Text className="font-heading text-h2 text-text flex-1">
          Hoạt động ({age.months} tháng)
        </Text>
      </View>

      <View className="px-5">
        <ChildSwitcher
          children={children}
          activeChildId={activeChildId}
          onSwitch={setActiveChild}
        />
      </View>

      {/* Area filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5 py-3"
        className="max-h-12"
      >
        <Pressable
          onPress={() => setSelectedArea("all")}
          className={`px-4 h-9 rounded-full justify-center ${
            selectedArea === "all"
              ? "bg-primary-100 border border-primary"
              : "bg-surface border border-border"
          }`}
        >
          <Text
            className={`font-body-medium text-button-sm ${
              selectedArea === "all" ? "text-primary-dark" : "text-text-secondary"
            }`}
          >
            Tất cả
          </Text>
        </Pressable>
        {areas.map((area) => (
          <Pressable
            key={area}
            onPress={() => setSelectedArea(area)}
            className={`flex-row items-center h-9 px-4 rounded-full ${
              selectedArea === area
                ? "bg-primary-100 border border-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Emoji size={14} style={{ marginRight: 4 }}>{areaConfig[area].emoji}</Emoji>
            <Text
              className={`font-body-medium text-button-sm ${
                selectedArea === area ? "text-primary-dark" : "text-text-secondary"
              }`}
            >
              {areaConfig[area].label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Recent logs */}
        {recentLogs.length > 0 && (
          <View className="mb-4">
            <SectionHeader title="Gần đây" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
              {recentLogs.slice(0, 8).map((log) => (
                <View key={log.id} className="bg-primary-50 rounded-xl px-3 py-2">
                  <Text className="font-body text-small text-text">{log.activity_name}</Text>
                  <Text className="font-body text-small text-text-secondary">
                    {format(new Date(log.date), "dd/MM")}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Activities by area */}
        {isLoading ? (
          <SkeletonList count={5} showStats={false} />
        ) : filteredAreas.length === 0 ? (
          <EmptyState
            icon={Target}
            title="Chưa có hoạt động"
            description={`Hoạt động cho bé ${age.months} tháng sẽ được cập nhật từ seed data`}
          />
        ) : (
          filteredAreas.map((area) => (
            <View key={area} className="mb-5">
              <View className="flex-row items-center mb-3">
                <Emoji size={16} style={{ marginRight: 4 }}>{areaConfig[area].emoji}</Emoji>
                <Text className="font-heading text-h3 text-text">{areaConfig[area].label} ({byArea[area]!.length})</Text>
              </View>
              {byArea[area]!.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  area={area}
                  onLog={handleLog}
                />
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ActivityCard({
  activity,
  area,
  onLog,
}: {
  activity: Activity;
  area: DevArea;
  onLog: (a: Activity) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card padding="md" className="mb-2" onPress={() => setExpanded(!expanded)}>
      <View className="flex-row items-start">
        <View className="flex-1">
          <Text className="font-body-medium text-body text-text">{activity.title}</Text>
          {activity.description && (
            <Text
              className="font-body text-caption text-text-secondary mt-1"
              numberOfLines={expanded ? undefined : 2}
            >
              {activity.description}
            </Text>
          )}
          <View className="flex-row flex-wrap gap-1.5 mt-2">
            <Badge
              label={areaConfig[area].label}
              variant={areaConfig[area].badge}
              size="sm"
            />
            {activity.difficulty && (
              <Badge
                label={activity.difficulty === "easy" ? "Dễ" : activity.difficulty === "medium" ? "Vừa" : "Khó"}
                variant={activity.difficulty === "easy" ? "sage" : activity.difficulty === "medium" ? "peach" : "coral"}
                size="sm"
              />
            )}
            {activity.duration_min && (
              <Badge label={`${activity.duration_min}p`} variant="sky" size="sm" />
            )}
          </View>
        </View>
        <Pressable
          onPress={() => onLog(activity)}
          className="w-10 h-10 rounded-full bg-sage-light items-center justify-center ml-2"
        >
          <Check size={20} color={colors.sage.dark} />
        </Pressable>
      </View>

      {expanded && activity.materials && activity.materials.length > 0 && (
        <View className="mt-3 pt-3 border-t border-border">
          <Text className="font-body-medium text-caption text-text mb-1">Chuẩn bị:</Text>
          {activity.materials.map((m, i) => (
            <Text key={i} className="font-body text-small text-text-secondary">
              • {m}
            </Text>
          ))}
        </View>
      )}
    </Card>
  );
}
