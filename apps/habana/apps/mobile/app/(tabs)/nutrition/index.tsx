import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronRight, FlaskConical, CircleCheck, AlertTriangle } from "lucide-react-native";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { useFoodIntro } from "@/hooks/useFoodIntro";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState } from "@/components/shared";
import { Badge, Emoji } from "@/components/ui"
import { colors } from "@/lib/theme";

const menuItems = [
  {
    key: "feeding",
    emoji: "🍼",
    title: "Nhật ký ăn",
    desc: "Ghi nhận bữa ăn hàng ngày",
    route: "/(tabs)/tracker/feeding" as any,
  },
  {
    key: "recipes",
    emoji: "👩‍🍳",
    title: "Công thức nấu ăn",
    desc: "Công thức phù hợp theo tháng tuổi",
    route: "/(tabs)/nutrition/recipes" as any,
  },
  {
    key: "food-intro",
    emoji: "🥦",
    title: "Thực phẩm mới",
    desc: "Theo dõi quy tắc 3 ngày",
    route: "/(tabs)/nutrition/food-intro" as any,
  },
  {
    key: "shopping",
    emoji: "🛒",
    title: "Danh sách mua sắm",
    desc: "Theo dõi đồ cần mua cho bé",
    route: "/(tabs)/nutrition/shopping" as any,
  },
];

export default function NutritionScreen() {
  const router = useRouter();
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );
  const { testingFoods, safeFoods, allergicFoods } = useFoodIntro(activeChildId);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-5 pt-4">
        <Text className="font-heading text-h1 text-text">Dinh dưỡng</Text>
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
        {/* Quick stats */}
        {(testingFoods.length > 0 || safeFoods.length > 0) && (
          <View className="mt-2 mb-4">
            <View className="flex-row gap-3">
              {testingFoods.length > 0 && (
                <View className="flex-1 bg-sky-light rounded-xl p-3">
                  <View className="flex-row items-center gap-1"><FlaskConical size={12} color="#3A8FE0" /><Text className="font-body text-small text-sky-dark">Đang thử</Text></View>
                  <Text className="font-heading text-h2 text-sky-dark mt-1">
                    {testingFoods.length}
                  </Text>
                </View>
              )}
              <View className="flex-1 bg-sage-light rounded-xl p-3">
                <View className="flex-row items-center gap-1"><CircleCheck size={12} color="#4A9A4A" /><Text className="font-body text-small text-sage-dark">An toàn</Text></View>
                <Text className="font-heading text-h2 text-sage-dark mt-1">
                  {safeFoods.length}
                </Text>
              </View>
              {allergicFoods.length > 0 && (
                <View className="flex-1 bg-coral-light rounded-xl p-3">
                  <View className="flex-row items-center gap-1"><AlertTriangle size={12} color="#D4564A" /><Text className="font-body text-small text-coral-dark">Dị ứng</Text></View>
                  <Text className="font-heading text-h2 text-coral-dark mt-1">
                    {allergicFoods.length}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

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

        {/* Age-based tip */}
        <View className="mt-6 bg-primary-50 rounded-xl p-4">
          <Text className="font-body-medium text-body text-primary-dark">
            <Emoji size={16}>💡</Emoji> Bé {age.months} tháng
          </Text>
          <Text className="font-body text-caption text-primary-dark mt-1">
            {age.months < 6
              ? "Bé dưới 6 tháng chỉ cần sữa mẹ hoặc sữa công thức. Chưa cần ăn dặm."
              : age.months < 9
                ? "Giai đoạn đầu ăn dặm: bắt đầu với cháo loãng, rau củ nghiền mịn."
                : age.months < 12
                  ? "Bé có thể ăn thức ăn thô hơn, bắt đầu tập bốc."
                  : "Bé có thể ăn hầu hết thực phẩm gia đình, cắt nhỏ phù hợp."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
