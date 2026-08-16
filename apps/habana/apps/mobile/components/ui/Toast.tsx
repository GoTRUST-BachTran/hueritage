import { View, Text, Pressable } from "react-native";
import Animated, { FadeInUp, FadeOutDown } from "react-native-reanimated";
import { useToastStore, type Toast as ToastType } from "@/stores/toast";

const typeStyles: Record<ToastType["type"], { bg: string; text: string }> = {
  success: { bg: "bg-sage", text: "text-white" },
  error: { bg: "bg-coral", text: "text-white" },
  info: { bg: "bg-sky", text: "text-white" },
  warning: { bg: "bg-peach", text: "text-text" },
};

function ToastItem({ toast }: { toast: ToastType }) {
  const { dismiss } = useToastStore();
  const s = typeStyles[toast.type];

  return (
    <Animated.View
      entering={FadeInUp.duration(200)}
      exiting={FadeOutDown.duration(200)}
    >
      <Pressable
        onPress={() => dismiss(toast.id)}
        className={`flex-row items-center px-4 py-3 rounded-xl mx-5 mb-2 shadow-md ${s.bg}`}
      >
        {toast.icon && <Text className="mr-2 text-base">{toast.icon}</Text>}
        <Text className={`font-body-medium text-body flex-1 ${s.text}`}>
          {toast.message}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function ToastContainer() {
  const { toasts } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <View className="absolute bottom-24 left-0 right-0 z-50" pointerEvents="box-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </View>
  );
}
