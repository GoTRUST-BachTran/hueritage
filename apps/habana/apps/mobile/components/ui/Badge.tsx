import { View, Text } from "react-native";

type BadgeVariant = "primary" | "sage" | "coral" | "sky" | "peach" | "lilac" | "mint" | "neutral";
type BadgeSize = "sm" | "md";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: string; // emoji
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: "bg-primary-100", text: "text-primary-dark" },
  sage: { bg: "bg-sage-light", text: "text-sage-dark" },
  coral: { bg: "bg-coral-light", text: "text-coral-dark" },
  sky: { bg: "bg-sky-light", text: "text-sky-dark" },
  peach: { bg: "bg-peach-light", text: "text-peach-dark" },
  lilac: { bg: "bg-lilac-light", text: "text-lilac-dark" },
  mint: { bg: "bg-mint-light", text: "text-mint-dark" },
  neutral: { bg: "bg-surface-alt", text: "text-text-secondary" },
};

export function Badge({ label, variant = "primary", size = "sm", icon }: BadgeProps) {
  const v = variantStyles[variant];
  const sizeClass = size === "sm" ? "h-6 px-2" : "h-8 px-3";
  const textSize = size === "sm" ? "text-small" : "text-caption";

  return (
    <View className={`flex-row items-center rounded-full ${v.bg} ${sizeClass}`}>
      {icon && <Text className="mr-1">{icon}</Text>}
      <Text className={`font-body-medium ${textSize} ${v.text}`}>{label}</Text>
    </View>
  );
}
