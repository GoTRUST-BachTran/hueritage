import { Pressable, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";

type AccentColor = "sky" | "peach" | "sage" | "mint" | "coral" | "lilac";

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
  color: AccentColor;
  onPress?: () => void;
}

const bgMap: Record<AccentColor, string> = {
  sky: "bg-sky-light",
  peach: "bg-peach-light",
  sage: "bg-sage-light",
  mint: "bg-mint-light",
  coral: "bg-coral-light",
  lilac: "bg-lilac-light",
};

const iconColorMap: Record<AccentColor, string> = {
  sky: "#3A8FE0",
  peach: "#D4824A",
  sage: "#4A9A4A",
  mint: "#3AAA96",
  coral: "#D4564A",
  lilac: "#8B5EBF",
};

export function StatCard({ icon: Icon, value, label, color, onPress }: StatCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`w-20 h-22 rounded-xl items-center justify-center ${bgMap[color]}`}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      <Icon size={24} color={iconColorMap[color]} />
      <Text className="font-mono text-body font-bold text-text mt-1">{value}</Text>
      <Text className="font-body text-caption text-text-secondary">{label}</Text>
    </Pressable>
  );
}
