import { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { X } from "lucide-react-native";
import { colors } from "@/lib/theme";
import { supabase } from "@/lib/supabase";
import { useChildren } from "@/hooks/useChildren";
import { Emoji } from "@/components/ui";

type FeedType = "breast" | "bottle" | "solid" | "drink";

const feedTypes: { value: FeedType; emoji: string; label: string }[] = [
  { value: "breast", emoji: "🤱", label: "Bú mẹ" },
  { value: "bottle", emoji: "🍼", label: "Sữa công thức" },
  { value: "solid", emoji: "🥣", label: "Ăn dặm" },
  { value: "drink", emoji: "🥤", label: "Uống nước" },
];

export default function QuickFeedModal() {
  const router = useRouter();
  const { activeChild } = useChildren();
  const [selectedType, setSelectedType] = useState<FeedType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!selectedType || !activeChild) return;

    setLoading(true);
    const { error } = await supabase.from("feeding_logs").insert({
      child_id: activeChild.id,
      type: selectedType,
      started_at: new Date().toISOString(),
      has_allergy_reaction: false,
    });
    setLoading(false);

    if (error) {
      Alert.alert("Lỗi", error.message);
      return;
    }

    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-6 pt-4">
        <Text className="text-xl font-bold text-text">Ghi nhận bữa ăn</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color={colors.text.DEFAULT} />
        </TouchableOpacity>
      </View>

      <View className="mt-8 flex-row flex-wrap justify-center gap-4 px-6">
        {feedTypes.map((ft) => (
          <TouchableOpacity
            key={ft.value}
            className={`w-[45%] items-center rounded-2xl py-6 ${
              selectedType === ft.value ? "bg-primary" : "bg-white"
            }`}
            onPress={() => setSelectedType(ft.value)}
          >
            <Emoji size={36}>{ft.emoji}</Emoji>
            <Text
              className={`mt-2 text-base font-medium ${
                selectedType === ft.value ? "text-white" : "text-text"
              }`}
            >
              {ft.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View className="mt-auto px-6 pb-8">
        <TouchableOpacity
          className={`items-center rounded-full py-4 ${
            selectedType && !loading ? "bg-primary" : "bg-gray-300"
          }`}
          onPress={handleSave}
          disabled={!selectedType || loading}
        >
          <Text className="text-lg font-bold text-white">
            {loading ? "Đang lưu..." : "Lưu"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
