import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Check,
  ArrowLeft,
  Baby,
  Moon,
  ShieldCheck,
  Ruler,
  Syringe,
  Pill,
  Star,
  Gamepad2,
  PartyPopper,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors } from "@/lib/theme";
import { usePreferencesStore } from "@/stores/preferences";

interface RoutineItem {
  id: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  label: string;
  description: string;
}

const routines: RoutineItem[] = [
  {
    id: "feeding",
    icon: Baby,
    iconColor: colors.peach.dark,
    iconBg: "bg-peach-light",
    label: "Theo dõi bú/ăn",
    description: "Ghi nhận lịch bú mẹ, sữa công thức, ăn dặm",
  },
  {
    id: "sleep",
    icon: Moon,
    iconColor: colors.lilac.dark,
    iconBg: "bg-lilac-light",
    label: "Theo dõi giấc ngủ",
    description: "Ghi nhận thời gian và chất lượng giấc ngủ",
  },
  {
    id: "diaper",
    icon: ShieldCheck,
    iconColor: colors.sky.dark,
    iconBg: "bg-sky-light",
    label: "Theo dõi tã",
    description: "Ghi nhận số lần thay tã",
  },
  {
    id: "growth",
    icon: Ruler,
    iconColor: colors.sage.dark,
    iconBg: "bg-sage-light",
    label: "Theo dõi tăng trưởng",
    description: "Cân nặng, chiều cao, vòng đầu",
  },
  {
    id: "vaccine",
    icon: Syringe,
    iconColor: colors.coral.dark,
    iconBg: "bg-coral-light",
    label: "Lịch tiêm chủng",
    description: "Nhắc nhở theo lịch BYT",
  },
  {
    id: "supplement",
    icon: Pill,
    iconColor: colors.mint.dark,
    iconBg: "bg-mint-light",
    label: "Vitamin & bổ sung",
    description: "DHA, D3K2, Sắt, Kẽm...",
  },
  {
    id: "milestone",
    icon: Star,
    iconColor: colors.primary.dark,
    iconBg: "bg-primary-100",
    label: "Mốc phát triển",
    description: "Theo dõi kỹ năng theo tháng tuổi",
  },
  {
    id: "activity",
    icon: Gamepad2,
    iconColor: colors.lilac.dark,
    iconBg: "bg-lilac-light",
    label: "Hoạt động & học tập",
    description: "Trò chơi, flashcard phù hợp lứa tuổi",
  },
];

export default function RoutineSetupScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(
    new Set(routines.map((r) => r.id)),
  );

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelected(next);
  };

  const setEnabledRoutines = usePreferencesStore((s) => s.setEnabledRoutines);

  const handleDone = () => {
    setEnabledRoutines(Array.from(selected));
    router.replace("/(tabs)/home");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Progress bar */}
      <View className="px-6 pt-4">
        <View className="h-1 rounded-full bg-border">
          <View className="h-1 w-full rounded-full bg-primary" />
        </View>
        <View className="flex-row justify-between items-center mt-2">
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-row items-center"
          >
            <ArrowLeft size={16} color={colors.text.light} />
            <Text className="font-body text-small text-text-light ml-1">
              Quay lại
            </Text>
          </TouchableOpacity>
          <Text className="font-body text-small text-text-light">
            Bước 3/3
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mt-6 mb-4">
          <Text className="font-heading text-h1 text-text text-center">
            Bạn muốn theo dõi gì?
          </Text>
          <Text className="font-body text-body text-text-secondary text-center mt-2">
            Chọn các mục bạn quan tâm. Có thể thay đổi sau.
          </Text>
        </View>

        {/* Routine items */}
        <View className="gap-3">
          {routines.map((item) => {
            const isSelected = selected.has(item.id);
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.id}
                className={`flex-row items-center rounded-2xl px-4 py-4 border-2 ${
                  isSelected
                    ? "border-primary bg-white"
                    : "border-transparent bg-white"
                }`}
                onPress={() => toggle(item.id)}
                activeOpacity={0.7}
              >
                {/* Icon */}
                <View
                  className={`h-12 w-12 items-center justify-center rounded-xl ${item.iconBg}`}
                >
                  <Icon size={24} color={item.iconColor} strokeWidth={1.5} />
                </View>

                {/* Text */}
                <View className="ml-3 flex-1">
                  <Text className="font-body-semibold text-body text-text">
                    {item.label}
                  </Text>
                  <Text className="font-body text-caption text-text-secondary mt-0.5">
                    {item.description}
                  </Text>
                </View>

                {/* Checkbox */}
                <View
                  className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
                    isSelected
                      ? "bg-primary border-primary"
                      : "bg-transparent border-border-dark"
                  }`}
                >
                  {isSelected && <Check size={14} color="#fff" strokeWidth={3} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selection count */}
        <Text className="font-body text-caption text-text-light text-center mt-4 mb-2">
          {selected.size} / {routines.length} đã chọn
        </Text>

        {/* Done button */}
        <TouchableOpacity
          className="flex-row items-center justify-center rounded-2xl bg-primary py-4 mt-2"
          onPress={handleDone}
          activeOpacity={0.8}
        >
          <PartyPopper size={20} color="#fff" strokeWidth={2} />
          <Text className="font-heading text-button text-white ml-2">
            Hoàn tất thiết lập
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
