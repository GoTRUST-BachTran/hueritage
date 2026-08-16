import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronRight, Target, ClipboardCheck } from "lucide-react-native";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { useActivities } from "@/hooks/useActivities";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState } from "@/components/shared";
import { Badge, Emoji } from "@/components/ui"
import { colors } from "@/lib/theme";

const menuItems = [
  {
    key: "activities",
    emoji: "🎯",
    title: "Hoạt động phát triển",
    desc: "Montessori, CDC theo tháng tuổi",
    route: "/(tabs)/discover/activities" as any,
  },
  {
    key: "articles",
    emoji: "📚",
    title: "Bài viết",
    desc: "Sprint 5",
    route: null,
  },
  {
    key: "flashcards",
    emoji: "🃏",
    title: "Flashcards",
    desc: "Sprint 5",
    route: null,
  },
];

export default function DiscoverScreen() {
  const router = useRouter();
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );
  const { activities, recentLogs } = useActivities(activeChildId, age.months);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-5 pt-4">
        <Text className="font-heading text-h1 text-text">Khám phá</Text>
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
        {/* Stats */}
        <View className="flex-row gap-3 mt-2 mb-4">
          <View className="flex-1 bg-lilac-light rounded-xl p-3">
            <View className="flex-row items-center gap-1"><Target size={12} color="#8B5EBF" /><Text className="font-body text-small text-lilac-dark">Hoạt động</Text></View>
            <Text className="font-heading text-h2 text-lilac-dark mt-1">
              {activities.length}
            </Text>
            <Text className="font-body text-small text-lilac-dark">phù hợp {age.months}m</Text>
          </View>
          <View className="flex-1 bg-mint-light rounded-xl p-3">
            <View className="flex-row items-center gap-1"><ClipboardCheck size={12} color="#3AAA96" /><Text className="font-body text-small text-mint-dark">Đã thực hiện</Text></View>
            <Text className="font-heading text-h2 text-mint-dark mt-1">
              {recentLogs.length}
            </Text>
            <Text className="font-body text-small text-mint-dark">gần đây</Text>
          </View>
        </View>

        {/* Menu */}
        <SectionHeader title="Chức năng" />
        <View className="gap-2">
          {menuItems.map((item) => (
            <Card
              key={item.key}
              padding="md"
              onPress={item.route ? () => router.push(item.route) : undefined}
            >
              <View className="flex-row items-center">
                <Emoji size={24} style={{ marginRight: 12 }}>{item.emoji}</Emoji>
                <View className="flex-1">
                  <Text className="font-body-medium text-body text-text">{item.title}</Text>
                  <Text className="font-body text-caption text-text-secondary">{item.desc}</Text>
                </View>
                {item.route ? (
                  <ChevronRight size={20} color="#B8AFA6" />
                ) : (
                  <Badge label="Sắp có" variant="neutral" size="sm" />
                )}
              </View>
            </Card>
          ))}
        </View>

        {/* Age tip */}
        <View className="mt-6 bg-primary-50 rounded-xl p-4">
          <Text className="font-body-medium text-body text-primary-dark">
            <Emoji size={16}>💡</Emoji> Phát triển bé {age.months} tháng
          </Text>
          <Text className="font-body text-caption text-primary-dark mt-1">
            {age.months < 4
              ? "Tập tummy time, kích thích giác quan bằng đồ chơi tương phản cao."
              : age.months < 8
                ? "Bé bắt đầu lẫy, tập ngồi. Khuyến khích với lẫy chơi trên sàn."
                : age.months < 12
                  ? "Bé tập bò, đứng vịn. Tạo không gian an toàn để bé khám phá."
                  : "Bé tập đi, nói từ đầu tiên. Đọc sách và hát cho bé mỗi ngày."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
