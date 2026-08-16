import { useEffect } from "react";
import { View, type ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from "react-native-reanimated";

interface SkeletonProps {
  width: number | "full";
  height: number;
  radius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width, height, radius = 8, style }: SkeletonProps) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 1500 }), -1, false);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.4, 0.7, 0.4]),
  }));

  return (
    <Animated.View
      style={[
        {
          width: width === "full" ? "100%" : width,
          height,
          borderRadius: radius,
          backgroundColor: "#FFF3E8", // surface-alt
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function SkeletonCard() {
  return (
    <View className="bg-surface rounded-xl p-5 gap-3">
      <Skeleton width="full" height={16} radius={8} />
      <Skeleton width="full" height={12} radius={6} />
      <Skeleton width={160} height={12} radius={6} />
      <View className="flex-row gap-2 mt-1">
        <Skeleton width={60} height={24} radius={12} />
        <Skeleton width={60} height={24} radius={12} />
        <Skeleton width={60} height={24} radius={12} />
      </View>
    </View>
  );
}
