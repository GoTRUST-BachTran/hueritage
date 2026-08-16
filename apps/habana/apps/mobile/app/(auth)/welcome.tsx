import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Baby } from "lucide-react-native";
import { colors } from "@/lib/theme";

const { width } = Dimensions.get("window");

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-8">
        {/* Placeholder — thay bằng ảnh bé từ assets/onboarding/ */}
        <View className="mb-8 h-64 w-64 items-center justify-center rounded-full bg-primary-light">
          <Baby size={120} color={colors.primary.dark} />
        </View>

        <Text className="text-center text-3xl font-bold text-text">
          Chào mừng đến{"\n"}HaBaNa
        </Text>
        <Text className="mt-3 text-center text-base text-text-secondary">
          Đồng hành cùng con trong 36 tháng đầu đời
        </Text>
      </View>

      <View className="px-8 pb-8">
        <TouchableOpacity
          className="items-center rounded-full bg-primary py-4"
          onPress={() => router.push("/(auth)/phone")}
        >
          <Text className="text-lg font-bold text-white">Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
