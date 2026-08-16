import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronLeft, X } from "lucide-react-native";
import { useAskQuestion } from "@/hooks/useCommunity";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { Button, Badge, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";

const suggestedTags = [
  "ăn dặm", "giấc ngủ", "tiêm chủng", "sốt", "phát triển",
  "sữa mẹ", "tã", "da liễu", "răng", "đồ chơi",
  "vận động", "ngôn ngữ", "dinh dưỡng", "dị ứng",
];

export default function AskQuestionScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { activeChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );
  const { askQuestion, isSubmitting } = useAskQuestion();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [includeAge, setIncludeAge] = useState(true);

  const toggleTag = (tag: string) => {
    if (tags.includes(tag)) {
      setTags(tags.filter((t) => t !== tag));
    } else if (tags.length < 5) {
      setTags([...tags, tag]);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Vui lòng nhập tiêu đề và nội dung");
      return;
    }

    const { data, error } = await askQuestion({
      title: title.trim(),
      body: body.trim(),
      tags: tags.length > 0 ? tags : undefined,
      childAgeMonths: includeAge ? age.months : undefined,
    });

    if (error) {
      toast.error("Không thể đăng câu hỏi");
    } else {
      toast.success("Đã đăng câu hỏi!");
      router.back();
    }
  };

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
          <Text className="font-heading text-h2 text-text flex-1">Đặt câu hỏi</Text>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <View className="mt-4">
            <Text className="font-body-medium text-body text-text mb-2">Tiêu đề *</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="VD: Bé 6 tháng biếng ăn phải làm sao?"
              placeholderTextColor="#B8AFA6"
              className="font-body text-body text-text bg-surface border border-border rounded-xl px-4 py-3"
              maxLength={150}
            />
            <Text className="font-body text-small text-text-light mt-1 text-right">
              {title.length}/150
            </Text>
          </View>

          {/* Body */}
          <View className="mt-3">
            <Text className="font-body-medium text-body text-text mb-2">Nội dung chi tiết *</Text>
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Mô tả chi tiết tình trạng, đã thử gì, bé bao nhiêu tháng tuổi..."
              placeholderTextColor="#B8AFA6"
              multiline
              textAlignVertical="top"
              className="font-body text-body text-text bg-surface border border-border rounded-xl px-4 py-3 min-h-[160px]"
              maxLength={2000}
            />
            <Text className="font-body text-small text-text-light mt-1 text-right">
              {body.length}/2000
            </Text>
          </View>

          {/* Tags */}
          <View className="mt-4">
            <Text className="font-body-medium text-body text-text mb-2">
              Chủ đề (tối đa 5)
            </Text>

            {/* Selected tags */}
            {tags.length > 0 && (
              <View className="flex-row flex-wrap gap-1.5 mb-2">
                {tags.map((tag) => (
                  <Pressable
                    key={tag}
                    onPress={() => toggleTag(tag)}
                    className="flex-row items-center bg-lilac-light rounded-full px-3 py-1.5 gap-1"
                  >
                    <Text className="font-body text-small text-lilac-dark">#{tag}</Text>
                    <X size={12} color={colors.lilac.dark} />
                  </Pressable>
                ))}
              </View>
            )}

            {/* Suggested tags */}
            <View className="flex-row flex-wrap gap-1.5">
              {suggestedTags
                .filter((t) => !tags.includes(t))
                .map((tag) => (
                  <Pressable
                    key={tag}
                    onPress={() => toggleTag(tag)}
                    className="bg-surface border border-border rounded-full px-3 py-1.5"
                  >
                    <Text className="font-body text-small text-text-secondary">#{tag}</Text>
                  </Pressable>
                ))}
            </View>
          </View>

          {/* Include age */}
          <Pressable
            onPress={() => setIncludeAge(!includeAge)}
            className="flex-row items-center mt-4 bg-surface border border-border rounded-xl px-4 py-3"
          >
            <View className={`w-5 h-5 rounded-md border-2 mr-3 items-center justify-center ${
              includeAge ? "bg-primary border-primary" : "border-border-dark"
            }`}>
              {includeAge && <Text className="text-white text-xs font-bold">✓</Text>}
            </View>
            <Text className="font-body text-body text-text flex-1">
              Kèm tuổi bé: {age.months} tháng
            </Text>
          </Pressable>

          {/* Tips */}
          <View className="mt-4 bg-primary-50 rounded-xl p-3">
            <Text className="font-body-medium text-caption text-primary-dark mb-1">
              <Emoji size={14}>💡</Emoji> Mẹo đặt câu hỏi hay
            </Text>
            <Text className="font-body text-small text-primary-dark">
              • Mô tả rõ triệu chứng/tình trạng{"\n"}
              • Ghi tuổi và cân nặng bé{"\n"}
              • Cho biết đã thử biện pháp gì{"\n"}
              • Một câu hỏi = một chủ đề
            </Text>
          </View>

          {/* Submit */}
          <View className="mt-6">
            <Button
              label="Đăng câu hỏi"
              onPress={handleSubmit}
              loading={isSubmitting}
              disabled={!title.trim() || !body.trim()}
            />
          </View>

          {/* Disclaimer */}
          <View className="mt-3 mb-4">
            <Text className="font-body text-small text-text-light text-center">
              Thông tin từ cộng đồng chỉ mang tính tham khảo.{"\n"}
              Luôn hỏi ý kiến bác sĩ cho vấn đề sức khoẻ.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
