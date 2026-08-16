import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  Clock,
  FlaskConical,
  CircleCheck,
  Salad,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format, differenceInDays } from "date-fns";
import { useChildren } from "@/hooks/useChildren";
import { useFoodIntro } from "@/hooks/useFoodIntro";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState, SkeletonList } from "@/components/shared";
import { Badge, Button, Emoji } from "@/components/ui"
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { FoodIntroduction, FoodIntroStatus } from "@/lib/database.types";

const statusConfig: Record<FoodIntroStatus, { label: string; emoji: string; badge: "sky" | "sage" | "coral" | "peach" }> = {
  testing: { label: "Đang thử", emoji: "🧪", badge: "sky" },
  safe: { label: "An toàn", emoji: "✅", badge: "sage" },
  allergic: { label: "Dị ứng", emoji: "⚠️", badge: "coral" },
  pending: { label: "Chờ kết quả", emoji: "⏳", badge: "peach" },
};

export default function FoodIntroScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChildId, setActiveChild } = useChildren();
  const {
    testingFoods,
    safeFoods,
    allergicFoods,
    pendingFoods,
    isLoading,
    addFood,
    updateStatus,
    deleteFood,
  } = useFoodIntro(activeChildId);

  const [showAdd, setShowAdd] = useState(false);
  const [foodName, setFoodName] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    if (!foodName.trim()) return;
    setIsAdding(true);
    const { error } = await addFood({ food_name: foodName.trim() });
    setIsAdding(false);
    if (error) toast.error("Không thể thêm");
    else {
      toast.success(`Bắt đầu thử ${foodName.trim()}`);
      setFoodName("");
      setShowAdd(false);
    }
  };

  const handleStatusChange = async (food: FoodIntroduction, status: FoodIntroStatus) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const { error } = await updateStatus(food.id, status);
    if (error) toast.error("Không thể cập nhật");
    else toast.success(`${food.food_name}: ${statusConfig[status].label}`);
  };

  const handleDelete = (food: FoodIntroduction) => {
    Alert.alert("Xoá", `Xoá ${food.food_name}?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          await deleteFood(food.id);
          toast.info("Đã xoá");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <View className="flex-row items-center px-5 pt-4 pb-2">
          <Pressable onPress={() => router.back()} className="mr-3">
            <ChevronLeft size={24} color={colors.text.DEFAULT} />
          </Pressable>
          <Text className="font-heading text-h2 text-text flex-1">Thực phẩm mới</Text>
        </View>

        <View className="px-5">
          <ChildSwitcher
            children={children}
            activeChildId={activeChildId}
            onSwitch={setActiveChild}
          />
        </View>

        {/* 3-day rule info */}
        <View className="mx-5 mt-2 bg-primary-50 rounded-xl p-3">
          <Text className="font-body text-caption text-primary-dark">
            <Emoji size={14}>📋</Emoji> Quy tắc 3 ngày: Cho bé thử 1 thực phẩm mới, chờ 3 ngày trước khi thử món tiếp theo để phát hiện dị ứng.
          </Text>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View className="mt-4">
              <SkeletonList count={4} showStats={false} />
            </View>
          ) : (
          <>
          {/* Testing now (3-day window) */}
          {testingFoods.length > 0 && (
            <View className="mt-4">
              <SectionHeader title={`Đang thử (${testingFoods.length})`} />
              {testingFoods.map((food) => {
                const daysLeft = 3 - differenceInDays(new Date(), new Date(food.started_date));
                return (
                  <Card key={food.id} padding="md" className="mb-2">
                    <View className="flex-row items-center">
                      <View className="mr-3"><FlaskConical size={24} color="#3A8FE0" /></View>
                      <View className="flex-1">
                        <Text className="font-body-medium text-body text-text">
                          {food.food_name}
                        </Text>
                        <View className="flex-row items-center gap-2 mt-0.5">
                          <Clock size={14} color={colors.sky.dark} />
                          <Text className="font-body text-small text-sky-dark">
                            Còn {daysLeft} ngày
                          </Text>
                        </View>
                      </View>
                      <View className="flex-row gap-1.5">
                        <Pressable
                          onPress={() => handleStatusChange(food, "safe")}
                          className="w-9 h-9 rounded-full bg-sage-light items-center justify-center"
                        >
                          <Check size={18} color={colors.sage.dark} />
                        </Pressable>
                        <Pressable
                          onPress={() => handleStatusChange(food, "allergic")}
                          className="w-9 h-9 rounded-full bg-coral-light items-center justify-center"
                        >
                          <AlertTriangle size={16} color={colors.coral.dark} />
                        </Pressable>
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}

          {/* Pending (testing > 3 days, need result) */}
          {pendingFoods.length > 0 && (
            <View className="mt-4">
              <SectionHeader title={`Chờ kết quả (${pendingFoods.length})`} />
              {pendingFoods.map((food) => (
                <Card key={food.id} padding="md" className="mb-2">
                  <View className="flex-row items-center">
                    <Emoji size={24} style={{ marginRight: 12 }}>⏳</Emoji>
                    <View className="flex-1">
                      <Text className="font-body-medium text-body text-text">
                        {food.food_name}
                      </Text>
                      <Text className="font-body text-small text-text-secondary">
                        Bắt đầu: {format(new Date(food.started_date), "dd/MM")}
                      </Text>
                    </View>
                    <View className="flex-row gap-1.5">
                      <Pressable
                        onPress={() => handleStatusChange(food, "safe")}
                        className="w-9 h-9 rounded-full bg-sage-light items-center justify-center"
                      >
                        <Check size={18} color={colors.sage.dark} />
                      </Pressable>
                      <Pressable
                        onPress={() => handleStatusChange(food, "allergic")}
                        className="w-9 h-9 rounded-full bg-coral-light items-center justify-center"
                      >
                        <AlertTriangle size={16} color={colors.coral.dark} />
                      </Pressable>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}

          {/* Add new food */}
          {showAdd ? (
            <View className="mt-4">
              <Card padding="md">
                <TextInput
                  value={foodName}
                  onChangeText={setFoodName}
                  placeholder="Tên thực phẩm (VD: Bí đỏ)"
                  placeholderTextColor="#B8AFA6"
                  autoFocus
                  className="font-body text-body text-text bg-surface rounded-lg px-3 py-2 mb-3"
                  onSubmitEditing={handleAdd}
                />
                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Button variant="secondary" size="sm" label="Huỷ" onPress={() => { setShowAdd(false); setFoodName(""); }} />
                  </View>
                  <View className="flex-1">
                    <Button size="sm" label="Bắt đầu thử" loading={isAdding} onPress={handleAdd} disabled={!foodName.trim()} />
                  </View>
                </View>
              </Card>
            </View>
          ) : (
            <Pressable
              onPress={() => setShowAdd(true)}
              className="flex-row items-center justify-center mt-4 py-3 bg-primary-50 rounded-xl"
            >
              <Plus size={20} color={colors.primary.DEFAULT} />
              <Text className="font-body-medium text-button-sm text-primary-dark ml-2">
                Thử thực phẩm mới
              </Text>
            </Pressable>
          )}

          {/* Safe foods */}
          {safeFoods.length > 0 && (
            <View className="mt-6">
              <SectionHeader title={`An toàn (${safeFoods.length})`} />
              <View className="flex-row flex-wrap gap-2">
                {safeFoods.map((food) => (
                  <Pressable
                    key={food.id}
                    onLongPress={() => handleDelete(food)}
                    className="bg-sage-light rounded-full px-3 py-1.5"
                  >
                    <View className="flex-row items-center gap-1">
                      <CircleCheck size={12} color="#4A9A4A" />
                      <Text className="font-body text-small text-sage-dark">{food.food_name}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Allergic foods */}
          {allergicFoods.length > 0 && (
            <View className="mt-4">
              <SectionHeader title={`Dị ứng (${allergicFoods.length})`} />
              <View className="flex-row flex-wrap gap-2">
                {allergicFoods.map((food) => (
                  <Pressable
                    key={food.id}
                    onLongPress={() => handleDelete(food)}
                    className="bg-coral-light rounded-full px-3 py-1.5"
                  >
                    <View className="flex-row items-center gap-1">
                      <AlertTriangle size={12} color="#D4564A" />
                      <Text className="font-body text-small text-coral-dark">{food.food_name}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {safeFoods.length === 0 && allergicFoods.length === 0 && testingFoods.length === 0 && pendingFoods.length === 0 && (
            <EmptyState
              icon={Salad}
              title="Chưa có thực phẩm nào"
              description="Bắt đầu cho bé thử thực phẩm mới khi bé đến tuổi ăn dặm"
            />
          )}
          </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
