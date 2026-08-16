import { Pressable, Text } from "react-native";

interface ChipProps {
  label: string;
  icon?: string; // emoji
  selected?: boolean;
  onPress?: () => void;
}

export function Chip({ label, icon, selected = false, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center h-8 px-3 rounded-full ${
        selected
          ? "bg-primary-100 border border-primary"
          : "bg-surface border border-border"
      }`}
    >
      {icon && <Text className="mr-1.5">{icon}</Text>}
      <Text
        className={`font-body-medium text-button-sm ${
          selected ? "text-primary-dark" : "text-text-secondary"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
