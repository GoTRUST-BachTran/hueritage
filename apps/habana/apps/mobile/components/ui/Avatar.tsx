import { View, Text } from "react-native";
import { Image } from "expo-image";
import { avatarSizes } from "@/constants/tokens";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  uri?: string | null;
  name: string;
  size?: AvatarSize;
  borderColor?: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Avatar({ uri, name, size = "md", borderColor }: AvatarProps) {
  const px = avatarSizes[size];

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: px,
          height: px,
          borderRadius: px / 2,
          borderWidth: borderColor ? 2 : 0,
          borderColor,
        }}
        contentFit="cover"
        transition={200}
      />
    );
  }

  return (
    <View
      style={{
        width: px,
        height: px,
        borderRadius: px / 2,
        borderWidth: borderColor ? 2 : 0,
        borderColor,
      }}
      className="items-center justify-center bg-primary-light"
    >
      <Text
        style={{ fontSize: px * 0.36 }}
        className="font-heading text-primary-dark"
      >
        {getInitials(name)}
      </Text>
    </View>
  );
}
