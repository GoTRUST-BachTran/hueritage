import { Stack } from "expo-router";

export default function NutritionLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="recipes" />
      <Stack.Screen name="food-intro" />
      <Stack.Screen name="shopping" />
    </Stack>
  );
}
