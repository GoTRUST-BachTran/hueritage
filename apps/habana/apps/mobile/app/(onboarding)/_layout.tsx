import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="family" />
      <Stack.Screen name="add-child" />
      <Stack.Screen name="routine-setup" />
    </Stack>
  );
}
