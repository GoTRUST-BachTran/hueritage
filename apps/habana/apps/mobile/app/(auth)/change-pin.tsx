import { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";

const PIN_LENGTH = 6;

export default function ChangePinScreen() {
  const router = useRouter();
  const [step, setStep] = useState<"create" | "confirm">("create");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [loading, setLoading] = useState(false);

  const currentPin = step === "create" ? pin : confirmPin;
  const setCurrentPin = step === "create" ? setPin : setConfirmPin;

  const handlePress = (digit: string) => {
    if (currentPin.length < PIN_LENGTH) {
      const next = currentPin + digit;
      setCurrentPin(next);

      if (next.length === PIN_LENGTH) {
        if (step === "create") {
          setTimeout(() => setStep("confirm"), 200);
        } else {
          handleConfirm(next);
        }
      }
    }
  };

  const handleDelete = () => {
    if (currentPin.length > 0) {
      setCurrentPin(currentPin.slice(0, -1));
    }
  };

  const handleConfirm = async (confirmed: string) => {
    if (pin !== confirmed) {
      Alert.alert("Lỗi", "Mã PIN không khớp. Vui lòng thử lại.");
      setStep("create");
      setPin("");
      setConfirmPin("");
      return;
    }

    setLoading(true);

    // Update password in Supabase Auth
    const { error: authError } = await supabase.auth.updateUser({
      password: pin,
    });

    if (authError) {
      Alert.alert("Lỗi", "Không thể đổi mã PIN. Vui lòng thử lại.");
      setStep("create");
      setPin("");
      setConfirmPin("");
      setLoading(false);
      return;
    }

    // Mark must_change_pin = false
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase
        .from("profiles")
        .update({ must_change_pin: false })
        .eq("id", user.id);

      // Check if needs profile setup or has family
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .single();

      const { data: membership } = await supabase
        .from("family_members")
        .select("family_id")
        .eq("user_id", user.id)
        .single();

      setLoading(false);

      if (membership) {
        router.replace("/(tabs)/home" as any);
      } else if (!profile?.display_name) {
        router.replace("/(auth)/profile-setup");
      } else {
        router.replace("/(onboarding)/family" as any);
      }
    } else {
      setLoading(false);
      router.replace("/(auth)/profile-setup");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-2xl font-bold text-text">
          {step === "create" ? "Tạo mã PIN mới" : "Xác nhận mã PIN"}
        </Text>
        <Text className="mt-2 text-base text-text-secondary">
          {step === "create"
            ? "Đây là lần đăng nhập đầu tiên.\nVui lòng tạo mã PIN 6 số mới."
            : "Nhập lại mã PIN để xác nhận"}
        </Text>

        {/* PIN dots */}
        <View className="mt-10 flex-row gap-4">
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <View
              key={i}
              className={`h-4 w-4 rounded-full ${
                i < currentPin.length ? "bg-primary" : "bg-gray-300"
              }`}
            />
          ))}
        </View>

        {loading && (
          <Text className="mt-4 text-base text-text-secondary">
            Đang cập nhật...
          </Text>
        )}

        {/* Number pad */}
        <View className="mt-12 w-full max-w-xs">
          {[
            ["1", "2", "3"],
            ["4", "5", "6"],
            ["7", "8", "9"],
            ["", "0", "delete"],
          ].map((row, ri) => (
            <View key={ri} className="flex-row justify-around py-2">
              {row.map((key) => {
                if (key === "")
                  return <View key="empty" className="h-16 w-16" />;
                if (key === "delete") {
                  return (
                    <TouchableOpacity
                      key={key}
                      className="h-16 w-16 items-center justify-center"
                      onPress={handleDelete}
                    >
                      <Text className="text-lg text-text-secondary">Xoá</Text>
                    </TouchableOpacity>
                  );
                }
                return (
                  <TouchableOpacity
                    key={key}
                    className="h-16 w-16 items-center justify-center rounded-full bg-white"
                    onPress={() => handlePress(key)}
                    disabled={loading}
                  >
                    <Text className="text-2xl font-bold text-text">{key}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
