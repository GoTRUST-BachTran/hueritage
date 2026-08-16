import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { colors } from "@/lib/theme";
import { Emoji } from "@/components/ui";

type Role = "mom" | "dad" | "grandma" | "grandpa";

const roles: { value: Role; label: string; emoji: string }[] = [
  { value: "mom", label: "Mẹ", emoji: "👩" },
  { value: "dad", label: "Bố", emoji: "👨" },
  { value: "grandma", label: "Bà", emoji: "👵" },
  { value: "grandpa", label: "Ông", emoji: "👴" },
];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên của bạn");
      return;
    }
    if (!role) {
      Alert.alert("Lỗi", "Vui lòng chọn vai trò");
      return;
    }

    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      Alert.alert("Lỗi", "Không tìm thấy tài khoản");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      display_name: name.trim(),
      role_label: role,
    });

    setLoading(false);

    if (error) {
      Alert.alert("Lỗi", error.message);
      return;
    }

    router.replace("/(onboarding)/family");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1 px-8"
        contentContainerStyle={{ paddingTop: 60, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-2xl font-bold text-text">Giới thiệu về bạn</Text>
        <Text className="mt-2 text-base text-text-secondary">
          Giúp chúng tôi cá nhân hoá trải nghiệm
        </Text>

        {/* Name input */}
        <View className="mt-8">
          <Text className="mb-2 text-sm font-medium text-text-secondary">
            Tên của bạn
          </Text>
          <TextInput
            className="rounded-2xl bg-white px-4 py-3 text-lg text-text"
            placeholder="Nhập tên"
            placeholderTextColor={colors.text.light}
            value={name}
            onChangeText={setName}
            autoFocus
          />
        </View>

        {/* Role selection */}
        <View className="mt-8">
          <Text className="mb-3 text-sm font-medium text-text-secondary">
            Bạn là ai của bé?
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {roles.map((r) => (
              <TouchableOpacity
                key={r.value}
                className={`items-center rounded-2xl px-6 py-4 ${
                  role === r.value ? "bg-primary" : "bg-white"
                }`}
                onPress={() => setRole(r.value)}
              >
                <Emoji size={30}>{r.emoji}</Emoji>
                <Text
                  className={`mt-1 text-sm font-medium ${
                    role === r.value ? "text-white" : "text-text"
                  }`}
                >
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          className={`mt-10 items-center rounded-full py-4 ${
            loading ? "bg-primary-light" : "bg-primary"
          }`}
          onPress={handleContinue}
          disabled={loading}
        >
          <Text className="text-lg font-bold text-white">
            {loading ? "Đang lưu..." : "Tiếp tục"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
