import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

/**
 * Event-driven network status hook via NetInfo.
 * Không polling — chỉ react khi network state thay đổi.
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    return NetInfo.addEventListener((state) => {
      setIsOnline(!!state.isConnected);
    });
  }, []);

  return { isOnline };
}
