import { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { X, Moon, Sun } from "lucide-react-native";
import { colors } from "@/lib/theme";
import { supabase } from "@/lib/supabase";
import { useChildren } from "@/hooks/useChildren";

export default function SleepTimerModal() {
  const router = useRouter();
  const { activeChild } = useChildren();
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const handleStart = () => {
    setIsRunning(true);
    setStartedAt(new Date());
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
  };

  const handleStop = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);

    if (!startedAt || !activeChild) return;

    const endedAt = new Date();
    const durationMinutes = Math.round(
      (endedAt.getTime() - startedAt.getTime()) / 60000
    );

    const { error } = await supabase.from("sleep_logs").insert({
      child_id: activeChild.id,
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      sleep_type: "nap" as const,
    });

    if (error) {
      Alert.alert("Lỗi", error.message);
      return;
    }

    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-6 pt-4">
        <Text className="text-xl font-bold text-text">Giấc ngủ</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color={colors.text.DEFAULT} />
        </TouchableOpacity>
      </View>

      <View className="flex-1 items-center justify-center">
        <View className="mb-8 h-40 w-40 items-center justify-center rounded-full bg-primary-light">
          {isRunning ? (
            <Moon size={60} color={colors.primary.dark} />
          ) : (
            <Sun size={60} color={colors.primary.dark} />
          )}
        </View>

        <Text className="text-5xl font-bold text-text">
          {formatTime(seconds)}
        </Text>

        <Text className="mt-4 text-base text-text-secondary">
          {isRunning ? "Bé đang ngủ..." : "Nhấn để bắt đầu"}
        </Text>
      </View>

      <View className="px-6 pb-8">
        {!isRunning ? (
          <TouchableOpacity
            className="items-center rounded-full bg-primary py-4"
            onPress={handleStart}
          >
            <Text className="text-lg font-bold text-white">Bắt đầu ngủ</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            className="items-center rounded-full bg-coral py-4"
            onPress={handleStop}
          >
            <Text className="text-lg font-bold text-white">Thức dậy</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
