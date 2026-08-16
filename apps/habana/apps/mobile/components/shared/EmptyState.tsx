import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Button } from "@/components/ui";

interface EmptyStateProps {
  icon: LucideIcon;
  iconColor?: string;
  title: string;
  description: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyState({ icon: Icon, iconColor = "#D4922B", title, description, action }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-12" accessibilityRole="text" accessibilityLabel={`${title}. ${description}`}>
      <View className="h-20 w-20 items-center justify-center rounded-full bg-primary-light mb-4">
        <Icon size={40} color={iconColor} />
      </View>
      <Text className="font-heading text-h3 text-text text-center">{title}</Text>
      <Text className="font-body text-body text-text-secondary text-center mt-2">
        {description}
      </Text>
      {action && (
        <View className="mt-6 w-full max-w-[240px]">
          <Button label={action.label} onPress={action.onPress} size="md" />
        </View>
      )}
    </View>
  );
}
