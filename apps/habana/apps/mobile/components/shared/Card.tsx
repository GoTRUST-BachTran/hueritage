import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { springs } from "@/constants/tokens";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type CardVariant = "default" | "highlighted" | "colored" | "glass";

interface CardProps {
  variant?: CardVariant;
  color?: string; // tailwind class for colored variant bg, e.g. "bg-coral-light"
  onPress?: () => void;
  children: React.ReactNode;
  padding?: "sm" | "md" | "lg";
  className?: string;
}

const paddingMap = { sm: "p-3", md: "p-4", lg: "p-5" };

export function Card({
  variant = "default",
  color,
  onPress,
  children,
  padding = "lg",
  className = "",
}: CardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (onPress) scale.value = withSpring(0.97, springs.default);
  };
  const handlePressOut = () => {
    if (onPress) scale.value = withSpring(1, springs.bouncy);
  };

  const variantClass =
    variant === "highlighted"
      ? "bg-surface border-2 border-primary"
      : variant === "colored"
        ? color ?? "bg-primary-50"
        : variant === "glass"
          ? "bg-white/70 border border-white/30"
          : "bg-surface shadow";

  const Wrapper = onPress ? AnimatedPressable : View;
  const wrapperProps = onPress
    ? { style: animatedStyle, onPressIn: handlePressIn, onPressOut: handlePressOut, onPress }
    : {};

  return (
    // @ts-ignore
    <Wrapper
      {...wrapperProps}
      className={`rounded-xl ${variantClass} ${paddingMap[padding]} ${className}`}
    >
      {children}
    </Wrapper>
  );
}
