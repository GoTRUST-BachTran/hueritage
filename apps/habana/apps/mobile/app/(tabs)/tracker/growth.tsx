import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronLeft, Plus, TrendingUp, Scale, Ruler, Brain, BarChart3 } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { useGrowth, getWHOPercentile } from "@/hooks/useGrowth";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, StatCard, SectionHeader, EmptyState, SkeletonList, SwipeToDelete, GrowthChart } from "@/components/shared";
import { Badge, Button } from "@/components/ui"
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { GrowthRecord } from "@/lib/database.types";

export default function GrowthScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );
  const { records, latest, isLoading, addRecord, deleteRecord } = useGrowth(activeChildId);

  const [showChart, setShowChart] = useState(true);
  const [chartMetric, setChartMetric] = useState<"weight" | "height" | "head">("weight");
  const [showAdd, setShowAdd] = useState(false);
  const [weightKg, setWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [headCm, setHeadCm] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    const wg = weightKg ? Math.round(parseFloat(weightKg) * 1000) : undefined;
    const hc = heightCm ? parseFloat(heightCm) : undefined;
    const head = headCm ? parseFloat(headCm) : undefined;

    if (!wg && !hc && !head) {
      toast.error("Nhập ít nhất một chỉ số");
      return;
    }

    setIsAdding(true);
    const { error } = await addRecord({
      date: format(new Date(), "yyyy-MM-dd"),
      weight_g: wg,
      height_cm: hc,
      head_circ_cm: head,
    });
    setIsAdding(false);

    if (error) toast.error("Không thể lưu");
    else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Đã cập nhật chỉ số");
      resetForm();
    }
  };

  const resetForm = () => {
    setShowAdd(false);
    setWeightKg("");
    setHeightCm("");
    setHeadCm("");
  };

  const handleDelete = async (id: string) => {
    await deleteRecord(id);
    toast.info("Đã xoá");
  };

  // WHO percentile for latest weight
  const whoInfo = latest?.weight_g && activeChild
    ? getWHOPercentile(age.months, latest.weight_g, activeChild.gender)
    : null;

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
          <Text className="font-heading text-h2 text-text flex-1">Tăng trưởng</Text>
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
        >
          {/* Current Stats */}
          {isLoading ? (
            <View className="mt-4">
              <SkeletonList count={2} showStats />
            </View>
          ) : (
          <View className="mt-4">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-3"
            >
              <StatCard
                icon={Scale}
                value={latest?.weight_g ? `${(latest.weight_g / 1000).toFixed(1)}kg` : "--"}
                label="Cân nặng"
                color="peach"
              />
              <StatCard
                icon={Ruler}
                value={latest?.height_cm ? `${latest.height_cm}cm` : "--"}
                label="Chiều cao"
                color="sky"
              />
              <StatCard
                icon={Brain}
                value={latest?.head_circ_cm ? `${latest.head_circ_cm}cm` : "--"}
                label="Vòng đầu"
                color="lilac"
              />
              {whoInfo && (
                <StatCard
                  icon={BarChart3}
                  value={`P${whoInfo.percentile}`}
                  label="WHO"
                  color={whoInfo.zone === "normal" ? "sage" : "coral"}
                />
              )}
            </ScrollView>
          </View>
          )}

          {/* WHO Info */}
          {whoInfo && (
            <View className="mt-3">
              <Card padding="sm">
                <View className="flex-row items-center">
                  <TrendingUp
                    size={16}
                    color={whoInfo.zone === "normal" ? colors.sage.dark : colors.coral.dark}
                  />
                  <Text className="font-body text-caption text-text-secondary ml-2">
                    {whoInfo.zone === "normal"
                      ? `Cân nặng bé nằm trong khoảng bình thường (P${whoInfo.percentile}) theo WHO`
                      : whoInfo.zone === "low"
                        ? `Cân nặng dưới P3 WHO — nên tham khảo bác sĩ`
                        : `Cân nặng trên P97 WHO — theo dõi chế độ ăn`}
                  </Text>
                </View>
              </Card>
            </View>
          )}

          {/* Growth Chart */}
          {records.length >= 2 && activeChild && (
            <View className="mt-4">
              <Card padding="md">
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="font-body-medium text-body text-text">Biểu đồ</Text>
                  <View className="flex-row gap-1">
                    {(["weight", "height", "head"] as const).map((m) => (
                      <Pressable
                        key={m}
                        onPress={() => setChartMetric(m)}
                        className={`px-3 py-1 rounded-full ${chartMetric === m ? "bg-primary-100" : "bg-surface"}`}
                      >
                        <Text className={`font-body text-caption ${chartMetric === m ? "text-primary-dark" : "text-text-secondary"}`}>
                          {m === "weight" ? "Cân" : m === "height" ? "Cao" : "Đầu"}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                <GrowthChart records={records} metric={chartMetric} gender={activeChild.gender} />
              </Card>
            </View>
          )}

          {/* Add Record */}
          {showAdd ? (
            <View className="mt-4">
              <Card padding="md">
                <Text className="font-body-medium text-body text-text mb-3">
                  Ghi chỉ số mới
                </Text>
                <View className="gap-3">
                  <View className="flex-row items-center gap-3">
                    <View className="w-20 flex-row items-center gap-1"><Scale size={14} color="#8B8178" /><Text className="font-body text-caption text-text-secondary">Cân nặng</Text></View>
                    <TextInput
                      value={weightKg}
                      onChangeText={setWeightKg}
                      placeholder="kg (VD: 7.5)"
                      placeholderTextColor="#B8AFA6"
                      keyboardType="decimal-pad"
                      className="flex-1 font-body text-body text-text bg-surface rounded-lg px-3 py-2"
                    />
                  </View>
                  <View className="flex-row items-center gap-3">
                    <View className="w-20 flex-row items-center gap-1"><Ruler size={14} color="#8B8178" /><Text className="font-body text-caption text-text-secondary">Cao</Text></View>
                    <TextInput
                      value={heightCm}
                      onChangeText={setHeightCm}
                      placeholder="cm (VD: 68.5)"
                      placeholderTextColor="#B8AFA6"
                      keyboardType="decimal-pad"
                      className="flex-1 font-body text-body text-text bg-surface rounded-lg px-3 py-2"
                    />
                  </View>
                  <View className="flex-row items-center gap-3">
                    <View className="w-20 flex-row items-center gap-1"><Brain size={14} color="#8B8178" /><Text className="font-body text-caption text-text-secondary">Vòng đầu</Text></View>
                    <TextInput
                      value={headCm}
                      onChangeText={setHeadCm}
                      placeholder="cm (VD: 43.2)"
                      placeholderTextColor="#B8AFA6"
                      keyboardType="decimal-pad"
                      className="flex-1 font-body text-body text-text bg-surface rounded-lg px-3 py-2"
                    />
                  </View>
                </View>
                <View className="flex-row gap-3 mt-4">
                  <View className="flex-1">
                    <Button variant="secondary" size="sm" label="Huỷ" onPress={resetForm} />
                  </View>
                  <View className="flex-1">
                    <Button size="sm" label="Lưu" loading={isAdding} onPress={handleAdd} />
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
                Cập nhật chỉ số
              </Text>
            </Pressable>
          )}

          {/* History */}
          <View className="mt-6">
            <SectionHeader title={`Lịch sử (${records.length})`} />
            {records.length === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="Chưa có dữ liệu"
                description="Ghi nhận chỉ số đầu tiên của bé"
              />
            ) : (
              records.map((r) => (
                <SwipeToDelete
                  key={r.id}
                  onDelete={() => handleDelete(r.id)}
                  message={`Xoá chỉ số ngày ${format(new Date(r.date), "dd/MM")}?`}
                  style={{ marginBottom: 8 }}
                >
                  <Card padding="md">
                    <View className="flex-row items-center">
                      <View className="flex-1">
                        <Text className="font-body-medium text-body text-text">
                          {format(new Date(r.date), "dd/MM/yyyy")}
                        </Text>
                        <View className="flex-row gap-3 mt-1">
                          {r.weight_g && (
                            <View className="flex-row items-center gap-0.5">
                              <Scale size={12} color="#8B8178" />
                              <Text className="font-body text-caption text-text-secondary">
                                {(r.weight_g / 1000).toFixed(1)}kg
                              </Text>
                            </View>
                          )}
                          {r.height_cm && (
                            <View className="flex-row items-center gap-0.5">
                              <Ruler size={12} color="#8B8178" />
                              <Text className="font-body text-caption text-text-secondary">
                                {r.height_cm}cm
                              </Text>
                            </View>
                          )}
                          {r.head_circ_cm && (
                            <View className="flex-row items-center gap-0.5">
                              <Brain size={12} color="#8B8178" />
                              <Text className="font-body text-caption text-text-secondary">
                                {r.head_circ_cm}cm
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  </Card>
                </SwipeToDelete>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
