import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Check } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { springs } from "@/constants/tokens";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  accentColor?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  disabled = false,
  size = "md",
  accentColor = "#7BC47B", // sage
}: CheckboxProps) {
  const scale = useSharedValue(1);
  const px = size === "sm" ? 20 : 24;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (disabled) return;
    scale.value = withSpring(1.15, springs.bouncy);
    setTimeout(() => {
      scale.value = withSpring(1, springs.bouncy);
    }, 100);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onChange(!checked);
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      className={`flex-row items-center gap-3 ${disabled ? "opacity-50" : ""}`}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Animated.View
        style={[
          animatedStyle,
          {
            width: px,
            height: px,
            borderRadius: px / 2,
            backgroundColor: checked ? accentColor : "transparent",
            borderWidth: checked ? 0 : 2,
            borderColor: "#D9CCBC",
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        {checked && <Check size={px * 0.6} color="#FFFFFF" strokeWidth={3} />}
      </Animated.View>
      {label && (
        <Text className="font-body-medium text-body text-text">{label}</Text>
      )}
    </Pressable>
  );
}
