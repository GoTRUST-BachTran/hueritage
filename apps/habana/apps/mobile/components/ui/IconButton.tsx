import { Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import type { LucideIcon } from "lucide-react-native";
import { springs } from "@/constants/tokens";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface IconButtonProps {
  icon: LucideIcon;
  onPress: () => void;
  size?: number;
  iconSize?: number;
  color?: string;
  variant?: "default" | "ghost";
  accessibilityLabel: string;
}

export function IconButton({
  icon: Icon,
  onPress,
  size = 44,
  iconSize = 24,
  color = "#2D2D2D",
  variant = "default",
  accessibilityLabel,
}: IconButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, springs.default);
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, springs.bouncy);
  };
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <AnimatedPressable
      style={[animatedStyle, { width: size, height: size }]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      className={`items-center justify-center rounded-full ${variant === "default" ? "bg-surface shadow-sm" : ""}`}
    >
      <Icon size={iconSize} color={color} />
    </AnimatedPressable>
  );
}
