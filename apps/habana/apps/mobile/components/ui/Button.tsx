import { Pressable, Text, ActivityIndicator, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import type { LucideIcon } from "lucide-react-native";
import { springs } from "@/constants/tokens";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  label: string;
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  onPress: () => void;
}

const variantStyles: Record<ButtonVariant, { container: string; text: string }> = {
  primary: {
    container: "bg-primary shadow-md",
    text: "text-white",
  },
  secondary: {
    container: "bg-surface border-[1.5px] border-border-dark",
    text: "text-text",
  },
  ghost: {
    container: "bg-transparent",
    text: "text-primary-dark",
  },
  danger: {
    container: "bg-coral",
    text: "text-white",
  },
};

const sizeStyles: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: "h-9 px-4", text: "text-button-sm" },
  md: { container: "h-12 px-6", text: "text-button" },
  lg: { container: "h-13 px-8", text: "text-button" },
};

export function Button({
  variant = "primary",
  size = "lg",
  label,
  icon: Icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  fullWidth = true,
  onPress,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, springs.default);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springs.bouncy);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const v = variantStyles[variant];
  const s = sizeStyles[size];
  const iconColor = variant === "ghost" ? "#D4922B" : variant === "secondary" ? "#2D2D2D" : "#FFFFFF";
  const iconSize = size === "sm" ? 16 : 20;

  return (
    <AnimatedPressable
      style={animatedStyle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center rounded-full ${v.container} ${s.container} ${fullWidth ? "w-full" : ""} ${disabled ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        <View className="flex-row items-center gap-2">
          {Icon && iconPosition === "left" && <Icon size={iconSize} color={iconColor} />}
          <Text
            className={`font-body-semibold ${v.text} ${s.text}`}
          >
            {label}
          </Text>
          {Icon && iconPosition === "right" && <Icon size={iconSize} color={iconColor} />}
        </View>
      )}
    </AnimatedPressable>
  );
}
