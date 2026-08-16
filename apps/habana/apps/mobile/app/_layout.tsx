import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { JetBrainsMono_600SemiBold } from "@expo-google-fonts/jetbrains-mono";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { queryClient, asyncStoragePersister } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth";
import { useOfflineQueue } from "@/stores/offlineQueue";
import { usePushToken } from "@/hooks/usePushToken";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { ErrorBoundary, OfflineBanner } from "@/components/shared";
import { ToastContainer } from "@/components/ui";
import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { setSession, setLoading, isLoading } = useAuthStore();
  const { isOnline } = useNetworkStatus();
  const processQueue = useOfflineQueue((s) => s.processQueue);
  const pendingCount = useOfflineQueue((s) => s.queue.length);
  const authInitialized = useRef(false);

  // Register push notifications
  usePushToken();

  const [fontsLoaded] = useFonts({
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    JetBrainsMono_600SemiBold,
  });

  // Auth: chỉ dùng onAuthStateChange (fix race condition với getSession)
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!authInitialized.current) {
        authInitialized.current = true;
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [setSession, setLoading]);

  useEffect(() => {
    if (fontsLoaded && !isLoading) SplashScreen.hideAsync();
  }, [fontsLoaded, isLoading]);

  // Auto-sync offline queue when online
  useEffect(() => {
    if (isOnline && pendingCount > 0) {
      processQueue();
    }
  }, [isOnline, pendingCount, processQueue]);

  // Auto-sync when app comes to foreground
  useEffect(() => {
    const handleAppState = (state: AppStateStatus) => {
      if (state === "active" && pendingCount > 0) {
        processQueue();
      }
    };
    const sub = AppState.addEventListener("change", handleAppState);
    return () => sub.remove();
  }, [pendingCount, processQueue]);

  if (!fontsLoaded || isLoading) return null;

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister }}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ErrorBoundary>
          <StatusBar style="dark" />
          <OfflineBanner />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(onboarding)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="(modals)"
              options={{ presentation: "modal" }}
            />
          </Stack>
          <ToastContainer />
        </ErrorBoundary>
      </GestureHandlerRootView>
    </PersistQueryClientProvider>
  );
}
