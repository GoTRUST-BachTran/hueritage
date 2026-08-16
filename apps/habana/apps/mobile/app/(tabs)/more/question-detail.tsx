import { useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  ChevronLeft,
  Send,
  BookmarkIcon,
  ThumbsUp,
  ThumbsDown,
  Trash2,
  Bot,
  HelpCircle,
} from "lucide-react-native";
import { format, formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import * as Haptics from "expo-haptics";
import { useQuestionDetail } from "@/hooks/useCommunity";
import { useAuthStore } from "@/stores/auth";
import { Card, EmptyState } from "@/components/shared";
import { Badge } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { Answer, VoteValue } from "@/lib/database.types";

export default function QuestionDetailScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { session } = useAuthStore();
  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    question,
    answers,
    isBookmarked,
    myVotes,
    isLoading,
    addAnswer,
    vote,
    toggleBookmark,
    deleteAnswer,
  } = useQuestionDetail(id ?? null);

  const [answerText, setAnswerText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const handleSendAnswer = async () => {
    const text = answerText.trim();
    if (!text) return;

    setIsSending(true);
    const { error } = await addAnswer(text);
    setIsSending(false);

    if (error) toast.error("Không thể gửi câu trả lời");
    else {
      setAnswerText("");
      toast.success("Đã gửi câu trả lời");
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
    }
  };

  const handleVote = async (answerId: string, value: VoteValue) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { error } = await vote(answerId, value);
    if (error) toast.error("Không thể vote");
  };

  const handleBookmark = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { error } = await toggleBookmark();
    if (error) toast.error("Không thể lưu");
    else toast.success(isBookmarked ? "Đã bỏ lưu" : "Đã lưu");
  };

  const handleDeleteAnswer = (answerId: string) => {
    Alert.alert("Xoá", "Xoá câu trả lời này?", [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          await deleteAnswer(answerId);
          toast.info("Đã xoá");
        },
      },
    ]);
  };

  if (!question && !isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-row items-center px-5 pt-4 pb-2">
          <Pressable onPress={() => router.back()} className="mr-3">
            <ChevronLeft size={24} color={colors.text.DEFAULT} />
          </Pressable>
        </View>
        <EmptyState icon={HelpCircle} title="Không tìm thấy" description="Câu hỏi không tồn tại hoặc đã bị xoá" />
      </SafeAreaView>
    );
  }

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
          <Text className="font-heading text-h3 text-text flex-1" numberOfLines={1}>
            Chi tiết
          </Text>
          <Pressable onPress={handleBookmark} className="w-10 h-10 items-center justify-center">
            <BookmarkIcon
              size={22}
              color={isBookmarked ? colors.primary.DEFAULT : colors.text.light}
              fill={isBookmarked ? colors.primary.DEFAULT : "transparent"}
            />
          </Pressable>
        </View>

        {/* Content */}
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {question && (
            <>
              {/* Question */}
              <View className="mt-2">
                <Text className="font-heading text-h2 text-text">{question.title}</Text>

                <View className="flex-row items-center mt-2 gap-2">
                  <Text className="font-body text-small text-text-secondary">
                    {question.profiles?.display_name ?? "Ẩn danh"}
                  </Text>
                  <Text className="font-body text-small text-text-light">
                    {formatDistanceToNow(new Date(question.created_at), { locale: vi, addSuffix: true })}
                  </Text>
                </View>

                {question.tags && question.tags.length > 0 && (
                  <View className="flex-row flex-wrap gap-1 mt-2">
                    {question.tags.map((tag) => (
                      <Badge key={tag} label={`#${tag}`} variant="lilac" size="sm" />
                    ))}
                    {question.child_age_months !== null && (
                      <Badge label={`${question.child_age_months} tháng`} variant="sky" size="sm" />
                    )}
                  </View>
                )}

                <Text className="font-body text-body text-text mt-3 leading-6">
                  {question.body}
                </Text>
              </View>

              {/* Answers */}
              <View className="mt-6">
                <Text className="font-heading text-h3 text-text mb-3">
                  {answers.length} câu trả lời
                </Text>

                {answers.length === 0 ? (
                  <View className="bg-surface rounded-xl p-4">
                    <Text className="font-body text-body text-text-secondary text-center">
                      Chưa có câu trả lời. Hãy là người đầu tiên!
                    </Text>
                  </View>
                ) : (
                  <View className="gap-3">
                    {answers.map((answer) => (
                      <AnswerCard
                        key={answer.id}
                        answer={answer}
                        myVote={myVotes[answer.id]}
                        isOwner={answer.author_id === session?.user.id}
                        onVote={(value) => handleVote(answer.id, value)}
                        onDelete={() => handleDeleteAnswer(answer.id)}
                      />
                    ))}
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>

        {/* Answer input */}
        <View className="px-5 pb-3 pt-2 border-t border-border bg-background">
          <View className="flex-row items-end gap-2">
            <View className="flex-1 bg-surface border border-border rounded-2xl px-4 py-2 max-h-28">
              <TextInput
                value={answerText}
                onChangeText={setAnswerText}
                placeholder="Viết câu trả lời..."
                placeholderTextColor="#B8AFA6"
                multiline
                className="font-body text-body text-text"
              />
            </View>
            <Pressable
              onPress={handleSendAnswer}
              disabled={!answerText.trim() || isSending}
              className={`w-11 h-11 rounded-full items-center justify-center ${
                answerText.trim() && !isSending ? "bg-primary" : "bg-border"
              }`}
            >
              <Send size={20} color={answerText.trim() && !isSending ? "#FFFFFF" : "#B8AFA6"} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function AnswerCard({
  answer,
  myVote,
  isOwner,
  onVote,
  onDelete,
}: {
  answer: Answer;
  myVote?: VoteValue;
  isOwner: boolean;
  onVote: (value: VoteValue) => void;
  onDelete: () => void;
}) {
  return (
    <Card padding="md">
      {/* Author + AI badge */}
      <View className="flex-row items-center mb-2">
        {answer.is_ai ? (
          <>
            <Bot size={16} color={colors.lilac.dark} />
            <Text className="font-body-medium text-small text-lilac-dark ml-1">AI Gợi ý</Text>
          </>
        ) : (
          <Text className="font-body-medium text-small text-text-secondary">
            {answer.profiles?.display_name ?? "Ẩn danh"}
          </Text>
        )}
        <Text className="font-body text-small text-text-light ml-2">
          {formatDistanceToNow(new Date(answer.created_at), { locale: vi, addSuffix: true })}
        </Text>

        {isOwner && (
          <Pressable onPress={onDelete} className="ml-auto w-8 h-8 items-center justify-center">
            <Trash2 size={14} color={colors.coral.dark} />
          </Pressable>
        )}
      </View>

      {/* Body */}
      <Text className="font-body text-body text-text leading-6">{answer.body}</Text>

      {/* Vote buttons */}
      <View className="flex-row items-center mt-3 gap-4">
        <Pressable
          onPress={() => onVote(1)}
          className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full ${
            myVote === 1 ? "bg-sage-light" : "bg-surface"
          }`}
        >
          <ThumbsUp
            size={16}
            color={myVote === 1 ? colors.sage.dark : colors.text.light}
            fill={myVote === 1 ? colors.sage.dark : "transparent"}
          />
          <Text
            className={`font-body text-small ${
              myVote === 1 ? "text-sage-dark" : "text-text-light"
            }`}
          >
            {answer.vote_count > 0 ? answer.vote_count : ""}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onVote(-1)}
          className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full ${
            myVote === -1 ? "bg-coral-light" : "bg-surface"
          }`}
        >
          <ThumbsDown
            size={16}
            color={myVote === -1 ? colors.coral.dark : colors.text.light}
            fill={myVote === -1 ? colors.coral.dark : "transparent"}
          />
        </Pressable>
      </View>
    </Card>
  );
}
