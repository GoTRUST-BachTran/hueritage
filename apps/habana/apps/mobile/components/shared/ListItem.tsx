import { Pressable, Text, View } from "react-native";
import { ChevronRight } from "lucide-react-native";

interface ListItemProps {
  leading?: React.ReactNode;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
  showDivider?: boolean;
}

export function ListItem({
  leading,
  title,
  subtitle,
  trailing,
  onPress,
  showChevron = false,
  showDivider = true,
}: ListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center px-4 min-h-[56px] py-3 ${showDivider ? "border-b border-border" : ""}`}
    >
      {leading && <View className="mr-3">{leading}</View>}
      <View className="flex-1">
        <Text className="font-body-medium text-body text-text">{title}</Text>
        {subtitle && (
          <Text className="font-body text-caption text-text-secondary mt-0.5">
            {subtitle}
          </Text>
        )}
      </View>
      {trailing && <View className="ml-3">{trailing}</View>}
      {showChevron && !trailing && (
        <ChevronRight size={20} color="#B8AFA6" />
      )}
    </Pressable>
  );
}
