import { View, ScrollView, Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { springs } from "@/constants/tokens";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PageLayoutProps {
  title?: string;
  showBack?: boolean;
  headerRight?: React.ReactNode;
  scrollable?: boolean;
  fab?: { icon: LucideIcon; onPress: () => void };
  children: React.ReactNode;
}

export function PageLayout({
  title,
  showBack = false,
  headerRight,
  scrollable = true,
  fab,
  children,
}: PageLayoutProps) {
  const fabScale = useSharedValue(1);
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const Content = scrollable ? ScrollView : View;

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      {(title || showBack || headerRight) && (
        <View className="flex-row items-center h-14 px-5">
          {showBack && (
            <Pressable onPress={() => router.back()} className="mr-3" hitSlop={8}>
              <ArrowLeft size={24} color="#2D2D2D" />
            </Pressable>
          )}
          {title && (
            <Text className="flex-1 font-heading text-h3 text-text">
              {title}
            </Text>
          )}
          {headerRight && <View className="ml-auto">{headerRight}</View>}
        </View>
      )}

      {/* Content */}
      <Content
        className="flex-1"
        {...(scrollable
          ? {
              contentContainerStyle: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 100 },
              showsVerticalScrollIndicator: false,
            }
          : { style: { paddingHorizontal: 20, paddingTop: 16 } })}
      >
        {children}
      </Content>

      {/* FAB */}
      {fab && (
        <AnimatedPressable
          style={fabStyle}
          onPressIn={() => {
            fabScale.value = withSpring(0.9, springs.default);
          }}
          onPressOut={() => {
            fabScale.value = withSpring(1, springs.bouncy);
          }}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            fab.onPress();
          }}
          className="absolute bottom-24 right-5 w-14 h-14 rounded-full bg-primary items-center justify-center shadow-lg"
        >
          <fab.icon size={24} color="#FFFFFF" />
        </AnimatedPressable>
      )}
    </SafeAreaView>
  );
}
