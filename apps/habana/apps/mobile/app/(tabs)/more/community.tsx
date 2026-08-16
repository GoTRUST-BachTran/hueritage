import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Search,
  Plus,
  MessageCircle,
  BookmarkIcon,
  Clock,
  ThumbsUp,
} from "lucide-react-native";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { useCommunity } from "@/hooks/useCommunity";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { Card, SectionHeader, EmptyState, SkeletonList } from "@/components/shared";
import { Badge } from "@/components/ui";
import { colors } from "@/lib/theme";
import type { Question } from "@/lib/database.types";

const popularTags = [
  "ăn dặm", "giấc ngủ", "tiêm chủng", "sốt", "phát triển",
  "sữa mẹ", "tã", "da liễu", "răng", "đồ chơi",
];

type Tab = "all" | "bookmarks";

export default function CommunityScreen() {
  const router = useRouter();
  const { activeChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );

  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | undefined>();

  const { questions, isLoading, refetch } = useCommunity({
    search: search || undefined,
    tag: selectedTag,
    bookmarksOnly: tab === "bookmarks",
  });

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ChevronLeft size={24} color={colors.text.DEFAULT} />
        </Pressable>
        <Text className="font-heading text-h2 text-text flex-1">Hỏi đáp cộng đồng</Text>
        <Pressable
          onPress={() => router.push("/(tabs)/more/ask-question" as any)}
          className="w-10 h-10 rounded-full bg-primary items-center justify-center"
        >
          <Plus size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Tabs */}
      <View className="flex-row px-5 gap-2 mb-2">
        <Pressable
          onPress={() => setTab("all")}
          className={`flex-1 h-9 rounded-full items-center justify-center ${
            tab === "all" ? "bg-primary-100 border border-primary" : "bg-surface border border-border"
          }`}
        >
          <Text className={`font-body-medium text-button-sm ${tab === "all" ? "text-primary-dark" : "text-text-secondary"}`}>
            Tất cả
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab("bookmarks")}
          className={`flex-1 h-9 rounded-full flex-row items-center justify-center ${
            tab === "bookmarks" ? "bg-primary-100 border border-primary" : "bg-surface border border-border"
          }`}
        >
          <BookmarkIcon size={14} color={tab === "bookmarks" ? colors.primary.dark : colors.text.secondary} />
          <Text className={`font-body-medium text-button-sm ml-1 ${tab === "bookmarks" ? "text-primary-dark" : "text-text-secondary"}`}>
            Đã lưu
          </Text>
        </Pressable>
      </View>

      {/* Search */}
      {tab === "all" && (
        <View className="px-5 mb-2">
          <View className="flex-row items-center bg-surface rounded-xl px-3 py-2">
            <Search size={18} color="#B8AFA6" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Tìm câu hỏi..."
              placeholderTextColor="#B8AFA6"
              className="flex-1 font-body text-body text-text ml-2"
            />
          </View>
        </View>
      )}

      {/* Tags filter */}
      {tab === "all" && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-1.5 px-5 pb-2"
          className="max-h-10"
        >
          {popularTags.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => setSelectedTag(selectedTag === tag ? undefined : tag)}
              className={`px-3 h-7 rounded-full justify-center ${
                selectedTag === tag
                  ? "bg-lilac-light border border-lilac"
                  : "bg-surface border border-border"
              }`}
            >
              <Text
                className={`font-body text-small ${
                  selectedTag === tag ? "text-lilac-dark" : "text-text-secondary"
                }`}
              >
                #{tag}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* Question List */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary.DEFAULT} />
        }
      >
        {isLoading ? (
          <SkeletonList count={4} showStats={false} />
        ) : questions.length === 0 ? (
          <EmptyState
            icon={MessageCircle}
            title={tab === "bookmarks" ? "Chưa có câu hỏi đã lưu" : "Chưa có câu hỏi"}
            description={
              tab === "bookmarks"
                ? "Lưu câu hỏi hay để xem lại sau"
                : "Hãy là người đầu tiên đặt câu hỏi!"
            }
          />
        ) : (
          <View className="mt-2 gap-2">
            {questions.map((q) => (
              <QuestionCard
                key={q.id}
                question={q}
                onPress={() => router.push({ pathname: "/(tabs)/more/question-detail" as any, params: { id: q.id } })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function QuestionCard({ question, onPress }: { question: Question; onPress: () => void }) {
  return (
    <Card padding="md" onPress={onPress}>
      <Text className="font-body-medium text-body text-text" numberOfLines={2}>
        {question.title}
      </Text>
      <Text className="font-body text-caption text-text-secondary mt-1" numberOfLines={2}>
        {question.body}
      </Text>

      {/* Tags */}
      {question.tags && question.tags.length > 0 && (
        <View className="flex-row flex-wrap gap-1 mt-2">
          {question.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} label={`#${tag}`} variant="lilac" size="sm" />
          ))}
          {question.child_age_months !== null && (
            <Badge label={`${question.child_age_months}m`} variant="sky" size="sm" />
          )}
        </View>
      )}

      {/* Meta */}
      <View className="flex-row items-center mt-2 gap-4">
        <View className="flex-row items-center gap-1">
          <MessageCircle size={14} color={colors.text.light} />
          <Text className="font-body text-small text-text-light">
            {question.answer_count}
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <ThumbsUp size={14} color={colors.text.light} />
          <Text className="font-body text-small text-text-light">
            {question.vote_count}
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Clock size={14} color={colors.text.light} />
          <Text className="font-body text-small text-text-light">
            {formatDistanceToNow(new Date(question.created_at), { locale: vi, addSuffix: true })}
          </Text>
        </View>
        {question.profiles?.display_name && (
          <Text className="font-body text-small text-text-light ml-auto" numberOfLines={1}>
            {question.profiles.display_name}
          </Text>
        )}
      </View>
    </Card>
  );
}
