import { useState } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { Camera, ImageIcon, X } from "lucide-react-native";
import { colors } from "@/lib/theme";

interface PhotoPickerProps {
  value?: string | null;
  onChange: (uri: string | null) => void;
  size?: number;
  placeholder?: string;
}

export function PhotoPicker({ value, onChange, size = 120, placeholder = "Thêm ảnh" }: PhotoPickerProps) {
  const [loading, setLoading] = useState(false);

  const pickImage = async (source: "camera" | "library") => {
    setLoading(true);
    try {
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      };

      const result = source === "camera"
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets[0]) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onChange(result.assets[0].uri);
      }
    } finally {
      setLoading(false);
    }
  };

  const showOptions = () => {
    Alert.alert("Chọn ảnh", undefined, [
      { text: "Chụp ảnh", onPress: () => pickImage("camera") },
      { text: "Thư viện ảnh", onPress: () => pickImage("library") },
      { text: "Huỷ", style: "cancel" },
    ]);
  };

  const handleRemove = () => {
    Alert.alert("Xoá ảnh?", undefined, [
      { text: "Huỷ", style: "cancel" },
      { text: "Xoá", style: "destructive", onPress: () => onChange(null) },
    ]);
  };

  if (value) {
    return (
      <View style={{ width: size, height: size }}>
        <Pressable onPress={showOptions}>
          <Image
            source={{ uri: value }}
            style={{ width: size, height: size, borderRadius: 16 }}
            contentFit="cover"
            transition={200}
          />
        </Pressable>
        <Pressable
          onPress={handleRemove}
          className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-coral items-center justify-center"
          accessibilityLabel="Xoá ảnh"
        >
          <X size={14} color="#FFFFFF" />
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      onPress={showOptions}
      disabled={loading}
      style={{ width: size, height: size }}
      className="rounded-2xl border-2 border-dashed border-border-dark items-center justify-center bg-surface"
      accessibilityLabel={placeholder}
    >
      <View className="items-center gap-1">
        <View className="flex-row gap-2">
          <Camera size={20} color={colors.text.secondary} />
          <ImageIcon size={20} color={colors.text.secondary} />
        </View>
        <Text className="font-body text-caption text-text-secondary mt-1">{placeholder}</Text>
      </View>
    </Pressable>
  );
}
