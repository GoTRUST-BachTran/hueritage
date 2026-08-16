import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Baby, Bell, Moon, UtensilsCrossed, Droplets, Pill } from "lucide-react-native";
import { useProfile } from "@/hooks/useProfile";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { useTodaySummary } from "@/hooks/useTodaySummary";
import { useChecklist } from "@/hooks/useChecklist";
import { useNotifications } from "@/hooks/useNotifications";
import { useGreeting } from "@/hooks/useTimeOfDay";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, StatCard, SectionHeader, EmptyState, SkeletonList } from "@/components/shared";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProgressRing, Checkbox } from "@/components/ui";
import { colors } from "@/lib/theme";

function formatSleepTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}p`;
  return m > 0 ? `${h}h${m.toString().padStart(2, "0")}` : `${h}h`;
}

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const { children, activeChild, activeChildId, isLoading: childrenLoading, setActiveChild } = useChildren();
  const { summary } = useTodaySummary(activeChildId);
  const { tasks, progress, completedCount, totalCount, toggleTask } = useChecklist(activeChildId);

  const { unreadCount } = useNotifications();
  const greeting = useGreeting(profile?.display_name ?? "bạn");
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );

  // Loading state
  if (childrenLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="px-5 pt-4">
          <Skeleton width={200} height={16} radius={8} />
          <Skeleton width={160} height={24} radius={8} style={{ marginTop: 8 }} />
        </View>
        <View className="px-5 mt-6">
          <SkeletonList count={3} showStats />
        </View>
      </SafeAreaView>
    );
  }

  // No children yet
  if (children.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <EmptyState
          icon={Baby}
          title="Chào mừng đến HaBaNa!"
          description="Thêm bé đầu tiên để bắt đầu theo dõi hành trình phát triển"
          action={{
            label: "+ Thêm bé",
            onPress: () => router.push("/(onboarding)/add-child"),
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pt-4">
          <View className="flex-1">
            <Text className="font-body-medium text-body text-text-secondary">
              {greeting}
            </Text>
            {activeChild && (
              <Text className="font-heading text-h2 text-text mt-0.5">
                {activeChild.name}{" "}
                <Text className="font-body text-body text-text-secondary">
                  — {age.label}
                </Text>
              </Text>
            )}
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/more/notifications" as any)}
            className="w-10 h-10 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={unreadCount > 0 ? `Thông báo, ${unreadCount} chưa đọc` : "Thông báo"}
          >
            <Bell size={24} color="#2D2D2D" />
            {unreadCount > 0 && (
              <View className="absolute top-0 right-0 bg-coral rounded-full min-w-[18px] h-[18px] items-center justify-center px-1">
                <Text className="text-white text-[10px] font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Child Switcher */}
        <View className="px-5">
          <ChildSwitcher
            children={children}
            activeChildId={activeChildId}
            onSwitch={setActiveChild}
          />
        </View>

        {/* Summary Cards */}
        <View className="px-5 mt-4">
          <SectionHeader title="Tóm tắt hôm nay" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-3"
          >
            <StatCard
              icon={Moon}
              value={formatSleepTime(summary.sleepMinutes)}
              label="Ngủ"
              color="sky"
            />
            <StatCard
              icon={UtensilsCrossed}
              value={`${summary.feedingCount} bữa`}
              label="Ăn"
              color="peach"
            />
            <StatCard
              icon={Droplets}
              value={`${summary.diaperCount} tã`}
              label="Tã"
              color="sage"
            />
            <StatCard
              icon={Pill}
              value={
                summary.supplementsTotal > 0
                  ? `${summary.supplementsTaken}/${summary.supplementsTotal}`
                  : "--"
              }
              label="Vitamin"
              color="mint"
            />
          </ScrollView>
        </View>

        {/* Daily Checklist Preview */}
        <View className="px-5 mt-6">
          <SectionHeader
            title="Việc cần làm"
            action={{
              label: "Xem tất cả",
              onPress: () => router.push("/(tabs)/tracker/checklist" as any),
            }}
          />
          <Card>
            {totalCount === 0 ? (
              <View className="items-center py-4">
                <ProgressRing progress={0} size={80} strokeWidth={8}>
                  <Text className="font-mono text-body font-bold text-text">0%</Text>
                </ProgressRing>
                <Text className="font-body text-body text-text-secondary mt-3">
                  Chưa có checklist — hãy thêm task
                </Text>
              </View>
            ) : (
              <View>
                <View className="flex-row items-center mb-3">
                  <ProgressRing progress={progress} size={56} strokeWidth={6}>
                    <Text className="font-mono text-small font-bold text-text">
                      {Math.round(progress * 100)}%
                    </Text>
                  </ProgressRing>
                  <Text className="font-body text-body text-text-secondary ml-3">
                    {completedCount}/{totalCount} việc đã xong
                  </Text>
                </View>
                {tasks.slice(0, 3).map((item) => (
                  <View key={item.id} className="flex-row items-center py-1.5">
                    <Checkbox
                      checked={item.completion?.completed ?? false}
                      onChange={(v) => toggleTask(item.id, v)}
                      size="sm"
                    />
                    <Text
                      className={`font-body text-caption ml-2 flex-1 ${
                        item.completion?.completed
                          ? "text-text-light line-through"
                          : "text-text"
                      }`}
                    >
                      {item.title}
                    </Text>
                  </View>
                ))}
                {totalCount > 3 && (
                  <Pressable onPress={() => router.push("/(tabs)/tracker/checklist" as any)}>
                    <Text className="font-body text-caption text-primary-dark mt-2 text-center">
                      +{totalCount - 3} việc khác →
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </Card>
        </View>

        {/* Quick Actions */}
        <View className="px-5 mt-6">
          <SectionHeader title="Ghi nhanh" />
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => router.push("/(modals)/quick-feed")}
              className="flex-1 bg-peach-light rounded-xl p-4 items-center"
              accessibilityRole="button"
              accessibilityLabel="Ghi bữa ăn nhanh"
            >
              <UtensilsCrossed size={24} color={colors.peach.dark} />
              <Text className="font-body-medium text-caption text-peach-dark mt-1">
                Bữa ăn
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/(modals)/sleep-timer")}
              className="flex-1 bg-sky-light rounded-xl p-4 items-center"
              accessibilityRole="button"
              accessibilityLabel="Ghi giấc ngủ nhanh"
            >
              <Moon size={24} color={colors.sky.dark} />
              <Text className="font-body-medium text-caption text-sky-dark mt-1">
                Giấc ngủ
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/(modals)/quick-diaper")}
              className="flex-1 bg-sage-light rounded-xl p-4 items-center"
              accessibilityRole="button"
              accessibilityLabel="Ghi tã nhanh"
            >
              <Droplets size={24} color={colors.sage.dark} />
              <Text className="font-body-medium text-caption text-sage-dark mt-1">
                Tã
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/(tabs)/tracker")}
              className="flex-1 bg-mint-light rounded-xl p-4 items-center"
              accessibilityRole="button"
              accessibilityLabel="Ghi vitamin"
            >
              <Pill size={24} color={colors.mint.dark} />
              <Text className="font-body-medium text-caption text-mint-dark mt-1">
                Vitamin
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
