import { Stack } from "expo-router";

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: "modal",
      }}
    >
      <Stack.Screen name="quick-feed" />
      <Stack.Screen name="sleep-timer" />
      <Stack.Screen name="quick-diaper" />
    </Stack>
  );
}
