import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import { Camera, ArrowRight, ArrowLeft, User, Calendar } from "lucide-react-native";
import { supabase } from "@/lib/supabase";
import { colors } from "@/lib/theme";

type Gender = "male" | "female";

export default function AddChildScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [dob, setDob] = useState(new Date());
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const isValid = name.trim().length > 0 && gender !== null;

  const handleAdd = async () => {
    if (!name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên bé");
      return;
    }
    if (!gender) {
      Alert.alert("Lỗi", "Vui lòng chọn giới tính");
      return;
    }

    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    let { data: membership } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("user_id", user.id)
      .single();

    if (!membership) {
      const { data: familyId, error: familyError } = await supabase.rpc(
        "create_family_with_member",
        { p_name: "Gia đình bé" },
      );

      if (familyError || !familyId) {
        Alert.alert("Lỗi", "Không thể tạo gia đình");
        setLoading(false);
        return;
      }

      membership = { family_id: familyId };
    }

    const isoDate = format(dob, "yyyy-MM-dd");

    let avatarUrl: string | null = null;
    if (avatarUri) {
      const ext = avatarUri.split(".").pop() ?? "jpg";
      const filePath = `children/${user.id}/${Date.now()}.${ext}`;
      const response = await fetch(avatarUri);
      const blob = await response.blob();
      const arrayBuffer = await new Response(blob).arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, arrayBuffer, {
          contentType: `image/${ext}`,
          upsert: true,
        });

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from("avatars")
          .getPublicUrl(filePath);
        avatarUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase.from("children").insert({
      family_id: membership.family_id,
      name: name.trim(),
      nickname: nickname.trim() || null,
      gender,
      date_of_birth: isoDate,
      avatar_url: avatarUrl,
    });

    setLoading(false);

    if (error) {
      Alert.alert("Lỗi", error.message);
      return;
    }

    router.push("/(onboarding)/routine-setup");
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Progress bar */}
      <View className="px-6 pt-4">
        <View className="h-1 rounded-full bg-border">
          <View className="h-1 w-2/3 rounded-full bg-primary" />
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
            Bước 2/3
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mt-6 mb-6">
          <Text className="font-heading text-h1 text-text text-center">
            Thông tin bé yêu
          </Text>
          <Text className="font-body text-body text-text-secondary text-center mt-2">
            Nhập thông tin để cá nhân hoá trải nghiệm
          </Text>
        </View>

        {/* Avatar */}
        <TouchableOpacity
          className="self-center mb-6"
          onPress={pickAvatar}
          activeOpacity={0.8}
        >
          <View className="h-28 w-28 items-center justify-center rounded-full bg-primary-50 border-2 border-dashed border-primary-200 overflow-hidden">
            {avatarUri ? (
              <Image
                source={{ uri: avatarUri }}
                className="h-28 w-28 rounded-full"
              />
            ) : (
              <Camera size={32} color={colors.primary.dark} strokeWidth={1.5} />
            )}
          </View>
          <Text className="font-body text-caption text-primary-dark text-center mt-2">
            Chọn ảnh bé
          </Text>
        </TouchableOpacity>

        {/* Name */}
        <View className="mb-4">
          <Text className="font-body-medium text-caption text-text-secondary mb-2 ml-1">
            TÊN BÉ *
          </Text>
          <View className="flex-row items-center rounded-2xl bg-white px-4 py-3.5 border border-border">
            <User size={20} color={colors.text.light} strokeWidth={1.5} />
            <TextInput
              className="flex-1 ml-3 text-body font-body text-text"
              placeholder="Nhập tên bé"
              placeholderTextColor={colors.text.light}
              value={name}
              onChangeText={setName}
              autoCorrect={false}
            />
          </View>
        </View>

        {/* Nickname */}
        <View className="mb-4">
          <Text className="font-body-medium text-caption text-text-secondary mb-2 ml-1">
            TÊN GỌI Ở NHÀ
          </Text>
          <View className="flex-row items-center rounded-2xl bg-white px-4 py-3.5 border border-border">
            <User size={20} color={colors.text.light} strokeWidth={1.5} />
            <TextInput
              className="flex-1 ml-3 text-body font-body text-text"
              placeholder="VD: Bống, Bi, Tép..."
              placeholderTextColor={colors.text.light}
              value={nickname}
              onChangeText={setNickname}
              autoCorrect={false}
            />
          </View>
        </View>

        {/* Gender */}
        <View className="mb-4">
          <Text className="font-body-medium text-caption text-text-secondary mb-2 ml-1">
            GIỚI TÍNH *
          </Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              className={`flex-1 flex-row items-center justify-center rounded-2xl py-4 border-2 ${
                gender === "male"
                  ? "border-sky bg-sky-light"
                  : "border-border bg-white"
              }`}
              onPress={() => setGender("male")}
              activeOpacity={0.8}
            >
              <View
                className={`h-10 w-10 items-center justify-center rounded-full ${
                  gender === "male" ? "bg-sky" : "bg-sky-light"
                }`}
              >
                <Text
                  style={{
                    fontSize: 20,
                    color: gender === "male" ? "#fff" : colors.sky.dark,
                  }}
                >
                  ♂
                </Text>
              </View>
              <Text
                className={`ml-2 font-body-semibold text-body ${
                  gender === "male" ? "text-sky-dark" : "text-text"
                }`}
              >
                Con trai
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 flex-row items-center justify-center rounded-2xl py-4 border-2 ${
                gender === "female"
                  ? "border-coral bg-coral-light"
                  : "border-border bg-white"
              }`}
              onPress={() => setGender("female")}
              activeOpacity={0.8}
            >
              <View
                className={`h-10 w-10 items-center justify-center rounded-full ${
                  gender === "female" ? "bg-coral" : "bg-coral-light"
                }`}
              >
                <Text
                  style={{
                    fontSize: 20,
                    color: gender === "female" ? "#fff" : colors.coral.dark,
                  }}
                >
                  ♀
                </Text>
              </View>
              <Text
                className={`ml-2 font-body-semibold text-body ${
                  gender === "female" ? "text-coral-dark" : "text-text"
                }`}
              >
                Con gái
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date of birth */}
        <View className="mb-6">
          <Text className="font-body-medium text-caption text-text-secondary mb-2 ml-1">
            NGÀY SINH *
          </Text>
          <View className="flex-row items-center rounded-2xl bg-white px-4 py-2 border border-border">
            <Calendar size={20} color={colors.text.light} strokeWidth={1.5} />
            <View className="ml-2">
              <DateTimePicker
                value={dob}
                mode="date"
                display="compact"
                maximumDate={new Date()}
                minimumDate={new Date(2020, 0, 1)}
                onChange={(_, selectedDate) => {
                  if (selectedDate) setDob(selectedDate);
                }}
                locale="vi"
              />
            </View>
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          className={`flex-row items-center justify-center rounded-2xl py-4 ${
            loading || !isValid ? "bg-primary-200" : "bg-primary"
          }`}
          onPress={handleAdd}
          disabled={loading || !isValid}
          activeOpacity={0.8}
        >
          <Text className="font-heading text-button text-white mr-2">
            {loading ? "Đang lưu..." : "Tiếp tục"}
          </Text>
          {!loading && <ArrowRight size={20} color="#fff" strokeWidth={2.5} />}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
