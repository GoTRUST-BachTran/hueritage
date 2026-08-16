import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Home, ArrowRight } from "lucide-react-native";
import { supabase } from "@/lib/supabase";
import { colors } from "@/lib/theme";

export default function FamilyScreen() {
  const router = useRouter();
  const [familyName, setFamilyName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!familyName.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên gia đình");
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

    const { data: familyId, error: familyError } = await supabase.rpc(
      "create_family_with_member",
      { p_name: familyName.trim() },
    );

    setLoading(false);

    if (familyError || !familyId) {
      Alert.alert("Lỗi", familyError?.message ?? "Không thể tạo gia đình");
      return;
    }

    router.push("/(onboarding)/add-child");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Progress bar */}
        <View className="px-6 pt-4">
          <View className="h-1 rounded-full bg-border">
            <View className="h-1 w-1/3 rounded-full bg-primary" />
          </View>
          <Text className="font-body text-small text-text-light mt-2">
            Bước 1/3
          </Text>
        </View>

        {/* Illustration */}
        <View className="items-center mt-8 mb-4">
          <View className="h-44 w-44 items-center justify-center rounded-full bg-primary-50">
            <View className="h-28 w-28 items-center justify-center rounded-full bg-primary-100">
              <Home size={48} color={colors.primary.dark} strokeWidth={1.5} />
            </View>
          </View>
        </View>

        {/* Content */}
        <View className="flex-1 px-6">
          <Text className="font-heading text-h1 text-text text-center">
            Tạo gia đình
          </Text>
          <Text className="font-body text-body text-text-secondary text-center mt-2 leading-relaxed">
            Đặt tên cho gia đình để mọi người{"\n"}cùng theo dõi bé yêu
          </Text>

          {/* Input */}
          <View className="mt-8">
            <Text className="font-body-medium text-caption text-text-secondary mb-2 ml-1">
              TÊN GIA ĐÌNH
            </Text>
            <View className="flex-row items-center rounded-2xl bg-white px-4 py-3.5 border border-border">
              <Home size={20} color={colors.text.light} strokeWidth={1.5} />
              <TextInput
                className="flex-1 ml-3 text-body font-body text-text"
                placeholder="VD: Gia đình Minh"
                placeholderTextColor={colors.text.light}
                value={familyName}
                onChangeText={setFamilyName}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleCreate}
              />
            </View>
          </View>
        </View>

        {/* Bottom action */}
        <View className="px-6 pb-6">
          <TouchableOpacity
            className={`flex-row items-center justify-center rounded-2xl py-4 ${
              loading || !familyName.trim() ? "bg-primary-200" : "bg-primary"
            }`}
            onPress={handleCreate}
            disabled={loading || !familyName.trim()}
            activeOpacity={0.8}
          >
            <Text className="font-heading text-button text-white mr-2">
              {loading ? "Đang tạo..." : "Tiếp tục"}
            </Text>
            {!loading && <ArrowRight size={20} color="#fff" strokeWidth={2.5} />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
