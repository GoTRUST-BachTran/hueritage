import { QueryClient } from "@tanstack/react-query";
import { onlineManager } from "@tanstack/react-query";
import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";

// Sync TanStack Query online status với NetInfo (event-driven, không polling)
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  });
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 phút
      gcTime: 30 * 60 * 1000, // 30 phút garbage collection
      retry: 2,
      refetchOnWindowFocus: false, // Mobile không có window focus
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Cache persistence — app restart không cần re-fetch
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "habana-query-cache",
  throttleTime: 1000,
});
