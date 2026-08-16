import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { X } from "lucide-react-native";

interface ModalLayoutProps {
  title: string;
  onClose?: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function ModalLayout({ title, onClose, children, footer }: ModalLayoutProps) {
  const handleClose = onClose ?? (() => router.back());

  return (
    <SafeAreaView className="flex-1 bg-surface">
      {/* Header */}
      <View className="flex-row items-center h-14 px-5 border-b border-border">
        <Text className="flex-1 font-heading text-h3 text-text">{title}</Text>
        <Pressable onPress={handleClose} hitSlop={8}>
          <X size={24} color="#2D2D2D" />
        </Pressable>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>

      {/* Footer */}
      {footer && (
        <View className="px-5 pb-6 pt-3 border-t border-border bg-surface">
          {footer}
        </View>
      )}
    </SafeAreaView>
  );
}
