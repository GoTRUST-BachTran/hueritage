import { useCallback } from "react";
import { Alert, Text, View, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { Trash2 } from "lucide-react-native";
import * as Haptics from "expo-haptics";

const DELETE_THRESHOLD = -80;
const SPRING_CONFIG = { damping: 20, stiffness: 200 };

interface SwipeToDeleteProps {
  children: React.ReactNode;
  /** Called when user confirms deletion */
  onDelete: () => void;
  /** Confirm dialog title */
  title?: string;
  /** Confirm dialog message */
  message?: string;
  style?: ViewStyle;
}

/** Swipe-left to reveal delete button with spring animation */
export function SwipeToDelete({
  children,
  onDelete,
  title = "Xoá",
  message = "Xoá ghi nhận này?",
  style,
}: SwipeToDeleteProps) {
  const translateX = useSharedValue(0);

  const confirmDelete = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(title, message, [
      {
        text: "Huỷ",
        style: "cancel",
        onPress: () => {
          translateX.value = withSpring(0, SPRING_CONFIG);
        },
      },
      {
        text: "Xoá",
        style: "destructive",
        onPress: () => {
          onDelete();
        },
      },
    ]);
  }, [title, message, onDelete, translateX]);

  const pan = Gesture.Pan()
    .activeOffsetX(-10)
    .onUpdate((e) => {
      // Only allow left swipe
      translateX.value = Math.min(0, e.translationX);
    })
    .onEnd(() => {
      if (translateX.value < DELETE_THRESHOLD) {
        translateX.value = withSpring(DELETE_THRESHOLD, SPRING_CONFIG);
        runOnJS(confirmDelete)();
      } else {
        translateX.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const deleteStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, DELETE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  return (
    <View style={style} className="overflow-hidden rounded-xl">
      {/* Delete background */}
      <Animated.View
        style={deleteStyle}
        className="absolute right-0 top-0 bottom-0 w-20 bg-coral rounded-r-xl items-center justify-center"
      >
        <Trash2 size={20} color="white" />
        <Text className="font-body text-[10px] text-white mt-0.5">Xoá</Text>
      </Animated.View>

      {/* Swipeable content */}
      <GestureDetector gesture={pan}>
        <Animated.View style={contentStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}
