import { useState, useRef } from "react";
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
import { supabase } from "@/lib/supabase";
import { colors } from "@/lib/theme";

const PIN_LENGTH = 6;

export default function PhoneScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"phone" | "pin">("phone");
  const phoneInputRef = useRef<TextInput>(null);

  const formattedPhone = phone.startsWith("0")
    ? `+84${phone.slice(1)}`
    : phone.startsWith("+")
      ? phone
      : `+84${phone}`;

  const handlePhoneContinue = () => {
    if (phone.length < 9) {
      Alert.alert("Lỗi", "Vui lòng nhập số điện thoại hợp lệ");
      return;
    }
    setStep("pin");
  };

  const handlePinPress = (digit: string) => {
    if (pin.length < PIN_LENGTH) {
      const next = pin + digit;
      setPin(next);
      if (next.length === PIN_LENGTH) {
        handleLogin(next);
      }
    }
  };

  const handlePinDelete = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };

  const handleLogin = async (pincode: string) => {
    setLoading(true);
    console.log("[AUTH] Step 1: signInWithPassword", { phone: formattedPhone, pinLength: pincode.length });

    const { data: signInData, error } = await supabase.auth.signInWithPassword({
      phone: formattedPhone,
      password: pincode,
    });

    setLoading(false);

    if (error) {
      console.error("[AUTH] Step 1 FAILED:", error.message, error.status, JSON.stringify(error));
      Alert.alert("Lỗi", `Đăng nhập thất bại: ${error.message}`);
      setPin("");
      return;
    }

    console.log("[AUTH] Step 1 OK — session:", !!signInData.session, "user:", signInData.user?.id);

    // Check if must change pin
    console.log("[AUTH] Step 2: getUser...");
    const {
      data: { user },
      error: getUserError,
    } = await supabase.auth.getUser();

    if (getUserError) {
      console.error("[AUTH] Step 2 FAILED:", getUserError.message);
    }
    console.log("[AUTH] Step 2 OK — user:", user?.id, "phone:", user?.phone);

    if (user) {
      console.log("[AUTH] Step 3: query profiles...");
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("must_change_pin, display_name")
        .eq("id", user.id)
        .single();

      if (profileError) {
        console.error("[AUTH] Step 3 FAILED:", profileError.message, profileError.code);
      }
      console.log("[AUTH] Step 3 OK — profile:", JSON.stringify(profile));

      if (profile?.must_change_pin) {
        console.log("[AUTH] → Redirect: change-pin");
        router.replace("/(auth)/change-pin");
        return;
      }

      // Check if has family → go home, else → profile setup
      console.log("[AUTH] Step 4: query family_members...");
      const { data: membership, error: memberError } = await supabase
        .from("family_members")
        .select("family_id")
        .eq("user_id", user.id)
        .single();

      if (memberError) {
        console.error("[AUTH] Step 4 FAILED:", memberError.message, memberError.code);
      }
      console.log("[AUTH] Step 4 OK — membership:", JSON.stringify(membership));

      if (membership) {
        console.log("[AUTH] → Redirect: home");
        router.replace("/(tabs)/home" as any);
      } else if (!profile?.display_name) {
        console.log("[AUTH] → Redirect: profile-setup");
        router.replace("/(auth)/profile-setup");
      } else {
        console.log("[AUTH] → Redirect: onboarding/family");
        router.replace("/(onboarding)/family" as any);
      }
    } else {
      console.error("[AUTH] No user after getUser — unexpected");
    }
  };

  if (step === "phone") {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <View className="flex-1 justify-center px-8">
            <Text className="text-2xl font-bold text-text">Đăng nhập</Text>
            <Text className="mt-2 text-base text-text-secondary">
              Nhập số điện thoại được cấp
            </Text>

            <View className="mt-8 flex-row items-center rounded-2xl bg-white px-4 py-3">
              <Text className="mr-2 text-lg text-text">+84</Text>
              <TextInput
                ref={phoneInputRef}
                className="flex-1 text-lg text-text"
                placeholder="969 427 306"
                placeholderTextColor={colors.text.light}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={12}
                autoFocus
                onSubmitEditing={handlePhoneContinue}
              />
            </View>

            <TouchableOpacity
              className="mt-6 items-center rounded-full bg-primary py-4"
              onPress={handlePhoneContinue}
            >
              <Text className="text-lg font-bold text-white">Tiếp tục</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // PIN entry step
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-2xl font-bold text-text">Nhập mã PIN</Text>
        <Text className="mt-2 text-base text-text-secondary">
          Nhập mã PIN 6 số cho {formattedPhone}
        </Text>

        {/* PIN dots */}
        <View className="mt-10 flex-row gap-4">
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <View
              key={i}
              className={`h-4 w-4 rounded-full ${
                i < pin.length ? "bg-primary" : "bg-gray-300"
              }`}
            />
          ))}
        </View>

        {loading && (
          <Text className="mt-4 text-base text-text-secondary">
            Đang đăng nhập...
          </Text>
        )}

        {/* Number pad */}
        <View className="mt-12 w-full max-w-xs">
          {[
            ["1", "2", "3"],
            ["4", "5", "6"],
            ["7", "8", "9"],
            ["back", "0", "delete"],
          ].map((row, ri) => (
            <View key={ri} className="flex-row justify-around py-2">
              {row.map((key) => {
                if (key === "back") {
                  return (
                    <TouchableOpacity
                      key={key}
                      className="h-16 w-16 items-center justify-center"
                      onPress={() => {
                        setStep("phone");
                        setPin("");
                      }}
                    >
                      <Text className="text-sm text-text-secondary">Quay lại</Text>
                    </TouchableOpacity>
                  );
                }
                if (key === "delete") {
                  return (
                    <TouchableOpacity
                      key={key}
                      className="h-16 w-16 items-center justify-center"
                      onPress={handlePinDelete}
                    >
                      <Text className="text-lg text-text-secondary">Xoá</Text>
                    </TouchableOpacity>
                  );
                }
                return (
                  <TouchableOpacity
                    key={key}
                    className="h-16 w-16 items-center justify-center rounded-full bg-white"
                    onPress={() => handlePinPress(key)}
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
