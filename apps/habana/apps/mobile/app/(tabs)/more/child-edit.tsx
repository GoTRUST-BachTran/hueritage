import { useState, useEffect } from "react";
import { View, Text, Alert, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useChildren } from "@/hooks/useChildren";
import { useToastStore } from "@/stores/toast";
import { PageLayout } from "@/components/layout";
import { Button, Input, Avatar, Emoji } from "@/components/ui"
import { Card } from "@/components/shared";
import type { Gender, FeedingMethod, WeaningMethod } from "@/lib/database.types";

export default function ChildEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { children, updateChild, deleteChild } = useChildren();
  const toast = useToastStore();

  const child = children.find((c) => c.id === id);

  const [name, setName] = useState(child?.name ?? "");
  const [dob, setDob] = useState(child?.date_of_birth ?? "");
  const [gender, setGender] = useState<Gender>(child?.gender ?? "male");
  const [weightG, setWeightG] = useState(child?.birth_weight_g?.toString() ?? "");
  const [heightCm, setHeightCm] = useState(child?.birth_height_cm?.toString() ?? "");
  const [saving, setSaving] = useState(false);

  if (!child) {
    return (
      <PageLayout title="Bé" showBack>
        <Text className="font-body text-body text-text-secondary text-center mt-8">
          Không tìm thấy thông tin bé
        </Text>
      </PageLayout>
    );
  }

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên bé");
      return;
    }
    setSaving(true);
    const { error } = await updateChild(id, {
      name: name.trim(),
      gender,
      birth_weight_g: weightG ? parseInt(weightG) : undefined,
      birth_height_cm: heightCm ? parseFloat(heightCm) : undefined,
    });
    setSaving(false);
    if (error) {
      Alert.alert("Lỗi", (error as Error).message ?? "Có lỗi xảy ra");
    } else {
      toast.success("Đã cập nhật thông tin bé");
      router.back();
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Xoá bé",
      `Bạn có chắc muốn xoá "${child.name}"? Tất cả dữ liệu theo dõi sẽ bị xoá vĩnh viễn.`,
      [
        { text: "Huỷ", style: "cancel" },
        {
          text: "Xoá",
          style: "destructive",
          onPress: async () => {
            const { error } = await deleteChild(id);
            if (!error) {
              toast.info(`Đã xoá ${child.name}`);
              router.back();
            }
          },
        },
      ]
    );
  };

  return (
    <PageLayout title={`Sửa thông tin — ${child.name}`} showBack>
      <View className="items-center mb-6">
        <Avatar uri={child.avatar_url} name={child.name} size="xl" />
      </View>

      <Input label="Tên bé" value={name} onChangeText={setName} placeholder="Nhập tên bé" />

      <Text className="font-body-medium text-caption text-text-secondary mt-4 mb-2">
        Giới tính
      </Text>
      <View className="flex-row gap-3">
        <Card
          variant={gender === "male" ? "highlighted" : "default"}
          padding="md"
          onPress={() => setGender("male")}
          className="flex-1 items-center"
        >
          <Emoji size={20}>♂</Emoji>
          <Text className="font-body-medium text-body text-text mt-1">Trai</Text>
        </Card>
        <Card
          variant={gender === "female" ? "highlighted" : "default"}
          padding="md"
          onPress={() => setGender("female")}
          className="flex-1 items-center"
        >
          <Emoji size={20}>♀</Emoji>
          <Text className="font-body-medium text-body text-text mt-1">Gái</Text>
        </Card>
      </View>

      <View className="flex-row gap-4 mt-4">
        <View className="flex-1">
          <Input
            label="Cân nặng sinh (g)"
            value={weightG}
            onChangeText={setWeightG}
            keyboardType="number-pad"
            placeholder="3200"
          />
        </View>
        <View className="flex-1">
          <Input
            label="Chiều cao sinh (cm)"
            value={heightCm}
            onChangeText={setHeightCm}
            keyboardType="decimal-pad"
            placeholder="50"
          />
        </View>
      </View>

      <Text className="font-body text-caption text-text-secondary mt-4">
        Ngày sinh: {child.date_of_birth}
      </Text>

      <View className="mt-8 gap-3">
        <Button label="Lưu thay đổi" onPress={handleSave} loading={saving} />
        <Button
          label="Xoá bé"
          variant="danger"
          onPress={handleDelete}
        />
      </View>
    </PageLayout>
  );
}
