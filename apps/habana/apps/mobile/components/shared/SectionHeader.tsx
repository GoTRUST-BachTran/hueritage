import { View, Text, Pressable } from "react-native";
import { ChevronRight } from "lucide-react-native";

interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between mb-3">
      <Text className="font-heading text-h3 text-text">{title}</Text>
      {action && (
        <Pressable onPress={action.onPress} className="flex-row items-center">
          <Text className="font-body-medium text-caption text-primary-dark mr-0.5">
            {action.label}
          </Text>
          <ChevronRight size={16} color="#D4922B" />
        </Pressable>
      )}
    </View>
  );
}
