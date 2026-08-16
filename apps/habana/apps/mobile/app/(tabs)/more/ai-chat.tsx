import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Send,
  Plus,
  Trash2,
  MessageCircle,
  Baby,
} from "lucide-react-native";
import { format } from "date-fns";
import { useChildren } from "@/hooks/useChildren";
import { useAiChat } from "@/hooks/useAiChat";
import { Card, EmptyState } from "@/components/shared";
import { Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";

const quickQuestions = [
  "Bé bị sốt phải làm sao?",
  "Khi nào cho bé ăn dặm?",
  "Bé ngủ bao nhiêu là đủ?",
  "Lịch tiêm chủng cho bé",
];

export default function AiChatScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { activeChildId } = useChildren();
  const {
    sessions,
    activeSession,
    messages,
    isLoading,
    isSending,
    loadSession,
    createSession,
    sendMessage,
    deleteSession,
    setActiveSession,
  } = useAiChat(activeChildId);

  const [input, setInput] = useState("");
  const [showSessions, setShowSessions] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    if (!activeSession) {
      const { data, error } = await createSession();
      if (error || !data) {
        toast.error("Không thể tạo phiên chat");
        return;
      }
    }

    setInput("");
    const { error } = await sendMessage(text);
    if (error) toast.error("Không thể gửi tin nhắn");
  };

  const handleQuickQuestion = async (q: string) => {
    if (!activeSession) {
      await createSession();
    }
    setInput("");
    await sendMessage(q);
  };

  const handleNewChat = async () => {
    setActiveSession(null);
    setShowSessions(false);
  };

  const handleDeleteSession = async (id: string) => {
    await deleteSession(id);
    toast.info("Đã xoá phiên chat");
  };

  // Session list view
  if (showSessions) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-row items-center px-5 pt-4 pb-2">
          <Pressable onPress={() => setShowSessions(false)} className="mr-3">
            <ChevronLeft size={24} color={colors.text.DEFAULT} />
          </Pressable>
          <Text className="font-heading text-h2 text-text flex-1">Lịch sử chat</Text>
          <Pressable onPress={handleNewChat}>
            <Plus size={24} color={colors.primary.DEFAULT} />
          </Pressable>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        >
          {sessions.length === 0 ? (
            <EmptyState
              icon={MessageCircle}
              title="Chưa có cuộc trò chuyện"
              description="Bắt đầu hỏi về sức khoẻ, dinh dưỡng, giấc ngủ của bé"
            />
          ) : (
            sessions.map((s) => (
              <Card key={s.id} padding="md" className="mb-2">
                <Pressable
                  onPress={() => {
                    loadSession(s.id);
                    setShowSessions(false);
                  }}
                  className="flex-row items-center"
                >
                  <MessageCircle size={20} color={colors.text.secondary} />
                  <View className="flex-1 ml-3">
                    <Text className="font-body-medium text-body text-text" numberOfLines={1}>
                      {s.title}
                    </Text>
                    <Text className="font-body text-small text-text-secondary">
                      {format(new Date(s.updated_at), "dd/MM HH:mm")}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => handleDeleteSession(s.id)}
                    className="w-8 h-8 items-center justify-center"
                  >
                    <Trash2 size={16} color={colors.coral.dark} />
                  </Pressable>
                </Pressable>
              </Card>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Chat view
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-2">
          <Pressable onPress={() => router.back()} className="mr-3">
            <ChevronLeft size={24} color={colors.text.DEFAULT} />
          </Pressable>
          <View className="flex-1">
            <Text className="font-heading text-h2 text-text">AI Chat</Text>
            <Text className="font-body text-small text-text-secondary">
              Hỏi đáp về chăm sóc bé
            </Text>
          </View>
          <Pressable onPress={() => setShowSessions(true)} className="mr-2">
            <MessageCircle size={22} color={colors.text.secondary} />
          </Pressable>
          <Pressable onPress={handleNewChat}>
            <Plus size={24} color={colors.primary.DEFAULT} />
          </Pressable>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 && !activeSession ? (
            <View className="mt-8">
              {/* Welcome */}
              <View className="items-center mb-6">
                <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-light mb-2">
                  <Baby size={32} color="#D4922B" />
                </View>
                <Text className="font-heading text-h2 text-text text-center">
                  Xin chào!
                </Text>
                <Text className="font-body text-body text-text-secondary text-center mt-1">
                  Hỏi bất cứ điều gì về chăm sóc bé
                </Text>
              </View>

              {/* Quick questions */}
              <View className="gap-2">
                {quickQuestions.map((q) => (
                  <Pressable
                    key={q}
                    onPress={() => handleQuickQuestion(q)}
                    className="bg-surface border border-border rounded-xl px-4 py-3"
                  >
                    <Text className="font-body text-body text-text">{q}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Disclaimer */}
              <View className="mt-6 bg-peach-light rounded-xl p-3">
                <Text className="font-body text-small text-peach-dark text-center">
                  <Emoji size={14}>⚠️</Emoji> Thông tin chỉ mang tính tham khảo, không thay thế tư vấn y khoa.
                  Luôn tham khảo ý kiến bác sĩ cho các vấn đề sức khoẻ của bé.
                </Text>
              </View>
            </View>
          ) : (
            <View className="mt-4 gap-3">
              {messages.map((msg) => (
                <View
                  key={msg.id}
                  className={`max-w-[85%] ${
                    msg.role === "user" ? "self-end" : "self-start"
                  }`}
                >
                  <View
                    className={`rounded-2xl px-4 py-3 ${
                      msg.role === "user"
                        ? "bg-primary rounded-br-sm"
                        : "bg-surface border border-border rounded-bl-sm"
                    }`}
                  >
                    <Text
                      className={`font-body text-body ${
                        msg.role === "user" ? "text-text-inverse" : "text-text"
                      }`}
                    >
                      {msg.content}
                    </Text>
                  </View>
                  <Text
                    className={`font-body text-small text-text-light mt-1 ${
                      msg.role === "user" ? "text-right" : "text-left"
                    }`}
                  >
                    {format(new Date(msg.created_at), "HH:mm")}
                  </Text>
                </View>
              ))}

              {isSending && (
                <View className="self-start bg-surface border border-border rounded-2xl rounded-bl-sm px-4 py-3">
                  <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View className="px-5 pb-3 pt-2 border-t border-border bg-background">
          <View className="flex-row items-end gap-2">
            <View className="flex-1 bg-surface border border-border rounded-2xl px-4 py-2 max-h-28">
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Nhập câu hỏi..."
                placeholderTextColor="#B8AFA6"
                multiline
                className="font-body text-body text-text"
                onSubmitEditing={handleSend}
              />
            </View>
            <Pressable
              onPress={handleSend}
              disabled={!input.trim() || isSending}
              className={`w-11 h-11 rounded-full items-center justify-center ${
                input.trim() && !isSending ? "bg-primary" : "bg-border"
              }`}
            >
              <Send size={20} color={input.trim() && !isSending ? "#FFFFFF" : "#B8AFA6"} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
