import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 32, paddingTop: 64 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="font-heading-extrabold text-display text-text">{title}</Text>
          {subtitle && (
            <Text className="font-body text-body-lg text-text-secondary mt-2">
              {subtitle}
            </Text>
          )}
          <View className="mt-8 flex-1">{children}</View>
        </ScrollView>
        {footer && (
          <View className="px-8 pb-6 pt-3">{footer}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
