import { View, Text } from "react-native";
import { WifiOff, CloudOff, RefreshCw } from "lucide-react-native";
import Animated, {
  FadeInUp,
  FadeOutUp,
} from "react-native-reanimated";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useOfflineQueue } from "@/stores/offlineQueue";

export function OfflineBanner() {
  const { isOnline } = useNetworkStatus();
  const pendingCount = useOfflineQueue((s) => s.queue.length);

  if (isOnline && pendingCount === 0) return null;

  return (
    <Animated.View
      entering={FadeInUp.duration(300)}
      exiting={FadeOutUp.duration(200)}
    >
      {!isOnline && (
        <View className="flex-row items-center bg-coral-light px-4 py-2.5 gap-2">
          <WifiOff size={16} color="#D4564A" />
          <Text className="font-body text-small text-coral-dark flex-1">
            Không có kết nối mạng — dữ liệu sẽ được lưu tạm
          </Text>
        </View>
      )}
      {isOnline && pendingCount > 0 && (
        <View className="flex-row items-center bg-peach-light px-4 py-2.5 gap-2">
          <RefreshCw size={16} color="#D4824A" />
          <Text className="font-body text-small text-peach-dark flex-1">
            Đang đồng bộ {pendingCount} thay đổi...
          </Text>
        </View>
      )}
    </Animated.View>
  );
}
