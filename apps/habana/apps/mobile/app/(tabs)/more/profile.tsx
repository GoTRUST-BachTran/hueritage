import { useState } from "react";
import { View, Text, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useProfile } from "@/hooks/useProfile";
import { useToastStore } from "@/stores/toast";
import { PageLayout } from "@/components/layout";
import { Button, Input, Avatar } from "@/components/ui";
import { Card } from "@/components/shared";

const roles = ["Mẹ", "Bố", "Ông", "Bà"];

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useProfile();
  const toast = useToastStore();

  const [name, setName] = useState(profile?.display_name ?? "");
  const [role, setRole] = useState(profile?.role_label ?? "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên");
      return;
    }
    setSaving(true);
    const { error } = await updateProfile({
      display_name: name.trim(),
      role_label: role || null,
    });
    setSaving(false);
    if (error) {
      Alert.alert("Lỗi", String(error));
    } else {
      toast.success("Đã cập nhật thông tin");
      router.back();
    }
  };

  return (
    <PageLayout title="Thông tin cá nhân" showBack>
      <View className="items-center mb-6">
        <Avatar
          uri={profile?.avatar_url}
          name={name || "?"}
          size="xl"
        />
      </View>

      <Input
        label="Tên hiển thị"
        value={name}
        onChangeText={setName}
        placeholder="Nhập tên của bạn"
      />

      <Text className="font-body-medium text-caption text-text-secondary mt-4 mb-2">
        Vai trò
      </Text>
      <View className="flex-row gap-3">
        {roles.map((r) => (
          <Card
            key={r}
            variant={role === r ? "highlighted" : "default"}
            padding="sm"
            onPress={() => setRole(r)}
            className="flex-1 items-center"
          >
            <Text className="font-body-medium text-body text-text">{r}</Text>
          </Card>
        ))}
      </View>

      <View className="mt-8">
        <Button
          label="Lưu thay đổi"
          onPress={handleSave}
          loading={saving}
        />
      </View>
    </PageLayout>
  );
}
