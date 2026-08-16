import { Stack } from "expo-router";

export default function MoreLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="ai-chat" />
      <Stack.Screen name="ask-question" />
      <Stack.Screen name="question-detail" />
      <Stack.Screen name="community" />
      <Stack.Screen name="child-edit" />
      <Stack.Screen name="change-pin" />
    </Stack>
  );
}
