import { Stack } from "expo-router";

export default function TrackerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="checklist" />
      <Stack.Screen name="sleep" />
      <Stack.Screen name="diaper" />
      <Stack.Screen name="feeding" />
      <Stack.Screen name="growth" />
      <Stack.Screen name="milestones" />
      <Stack.Screen name="vaccines" />
      <Stack.Screen name="health" />
    </Stack>
  );
}
