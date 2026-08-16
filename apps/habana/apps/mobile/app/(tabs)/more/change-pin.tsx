import { useState } from "react";
import { View, Text, TextInput, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useToastStore } from "@/stores/toast";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui";

type Step = "current" | "new" | "confirm";

export default function ChangePinScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const [step, setStep] = useState<Step>("current");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [loading, setLoading] = useState(false);

  const pin = step === "current" ? currentPin : step === "new" ? newPin : confirmPin;
  const setPin = step === "current" ? setCurrentPin : step === "new" ? setNewPin : setConfirmPin;

  const titles: Record<Step, string> = {
    current: "Nhập mã PIN hiện tại",
    new: "Nhập mã PIN mới (6 số)",
    confirm: "Xác nhận mã PIN mới",
  };

  const handleNext = async () => {
    if (pin.length !== 6) return;

    if (step === "current") {
      // Verify current PIN by re-authenticating
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.phone) {
        setLoading(false);
        Alert.alert("Lỗi", "Không tìm thấy tài khoản");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        phone: user.phone,
        password: currentPin,
      });
      setLoading(false);

      if (error) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Sai mã PIN", "Mã PIN hiện tại không đúng");
        setCurrentPin("");
        return;
      }
      setStep("new");
    } else if (step === "new") {
      setStep("confirm");
    } else {
      if (newPin !== confirmPin) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Không khớp", "Mã PIN xác nhận không khớp");
        setConfirmPin("");
        return;
      }

      setLoading(true);
      const { error } = await supabase.auth.updateUser({ password: newPin });
      setLoading(false);

      if (error) {
        Alert.alert("Lỗi", "Không thể đổi mã PIN. Vui lòng thử lại.");
        return;
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("Đã đổi mã PIN thành công");
      router.back();
    }
  };

  return (
    <PageLayout title="Đổi mã PIN" showBack scrollable={false}>
      <View className="flex-1 justify-center items-center px-8">
        <Text className="font-heading text-h2 text-text text-center mb-8">
          {titles[step]}
        </Text>

        {/* PIN dots */}
        <View className="flex-row gap-3 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <View
              key={i}
              className={`w-4 h-4 rounded-full ${
                i < pin.length ? "bg-primary" : "bg-border-dark"
              }`}
            />
          ))}
        </View>

        {/* Hidden input */}
        <TextInput
          value={pin}
          onChangeText={(v) => {
            const digits = v.replace(/\D/g, "").slice(0, 6);
            setPin(digits);
          }}
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
          secureTextEntry
          style={{ position: "absolute", opacity: 0 }}
        />

        {pin.length === 6 && (
          <Button
            label={loading ? "Đang xử lý..." : "Tiếp tục"}
            onPress={handleNext}
            fullWidth={false}
            disabled={loading}
          />
        )}
      </View>
    </PageLayout>
  );
}
