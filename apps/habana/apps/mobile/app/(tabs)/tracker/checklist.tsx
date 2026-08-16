import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Plus,
  Trash2,
  Flame,
  Trophy,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useChildren } from "@/hooks/useChildren";
import { useChecklist } from "@/hooks/useChecklist";
import type { ChecklistItem } from "@/hooks/useChecklist";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader } from "@/components/shared";
import { ProgressRing, Checkbox, Button, Badge, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";

export default function ChecklistScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChildId, setActiveChild } = useChildren();
  const {
    tasks,
    streak,
    isLoading,
    completedCount,
    totalCount,
    progress,
    toggleTask,
    addTask,
    deleteTask,
  } = useChecklist(activeChildId);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleToggle = async (item: ChecklistItem) => {
    const newCompleted = !item.completion?.completed;
    Haptics.impactAsync(
      newCompleted
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light
    );
    const { error } = await toggleTask(item.id, newCompleted);
    if (error) {
      toast.error("Không thể cập nhật task");
    } else if (newCompleted) {
      toast.success(`Hoàn thành: ${item.title}`);
    }
  };

  const handleAdd = async () => {
    const title = newTaskTitle.trim();
    if (!title) return;

    setIsAdding(true);
    const { error } = await addTask({ title });
    setIsAdding(false);

    if (error) {
      toast.error("Không thể thêm task");
    } else {
      setNewTaskTitle("");
      setShowAddForm(false);
      toast.success("Đã thêm task mới");
    }
  };

  const handleDelete = (item: ChecklistItem) => {
    Alert.alert("Xoá task", `Xoá "${item.title}"?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          await deleteTask(item.id);
          toast.info("Đã xoá task");
        },
      },
    ]);
  };

  const pendingTasks = tasks.filter((t) => !t.completion?.completed);
  const doneTasks = tasks.filter((t) => t.completion?.completed);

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
          <Text className="font-heading text-h2 text-text flex-1">
            Checklist hôm nay
          </Text>
        </View>

        <View className="px-5">
          <ChildSwitcher
            children={children}
            activeChildId={activeChildId}
            onSwitch={setActiveChild}
          />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Progress + Streak */}
          <View className="flex-row items-center mt-4 gap-4">
            <ProgressRing progress={progress} size={80} strokeWidth={8}>
              <Text className="font-mono text-body font-bold text-text">
                {Math.round(progress * 100)}%
              </Text>
            </ProgressRing>

            <View className="flex-1">
              <Text className="font-body-medium text-body text-text">
                {completedCount}/{totalCount} việc đã xong
              </Text>
              {streak && streak.current_streak > 0 && (
                <View className="flex-row items-center mt-2 gap-1.5">
                  <Flame size={16} color="#F5A623" />
                  <Text className="font-body-medium text-caption text-primary-dark">
                    {streak.current_streak} ngày liên tiếp
                  </Text>
                  {streak.current_streak >= streak.longest_streak &&
                    streak.current_streak > 1 && (
                      <View className="flex-row items-center ml-2">
                        <Trophy size={14} color="#D4922B" />
                        <Text className="font-body text-small text-primary-dark ml-0.5">
                          Kỷ lục!
                        </Text>
                      </View>
                    )}
                </View>
              )}
            </View>
          </View>

          {/* Pending Tasks */}
          <View className="mt-6">
            <SectionHeader title={`Cần làm (${pendingTasks.length})`} />
            {pendingTasks.length === 0 && totalCount > 0 ? (
              <Card>
                <Text className="font-body text-body text-sage-dark text-center py-3">
                  Tuyệt vời! Đã hoàn thành tất cả!
                </Text>
              </Card>
            ) : pendingTasks.length === 0 ? (
              <Card>
                <Text className="font-body text-body text-text-secondary text-center py-3">
                  Chưa có task nào. Thêm task đầu tiên!
                </Text>
              </Card>
            ) : (
              pendingTasks.map((item) => (
                <TaskRow
                  key={item.id}
                  item={item}
                  onToggle={() => handleToggle(item)}
                  onDelete={() => handleDelete(item)}
                />
              ))
            )}
          </View>

          {/* Done Tasks */}
          {doneTasks.length > 0 && (
            <View className="mt-4">
              <SectionHeader title={`Đã xong (${doneTasks.length})`} />
              {doneTasks.map((item) => (
                <TaskRow
                  key={item.id}
                  item={item}
                  onToggle={() => handleToggle(item)}
                  onDelete={() => handleDelete(item)}
                />
              ))}
            </View>
          )}

          {/* Add Task */}
          {showAddForm ? (
            <View className="mt-4">
              <Card padding="md">
                <TextInput
                  value={newTaskTitle}
                  onChangeText={setNewTaskTitle}
                  placeholder="Tên task mới..."
                  placeholderTextColor="#B8AFA6"
                  autoFocus
                  className="font-body text-body text-text py-2 px-1"
                  onSubmitEditing={handleAdd}
                  returnKeyType="done"
                />
                <View className="flex-row gap-3 mt-3">
                  <View className="flex-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      label="Huỷ"
                      onPress={() => {
                        setShowAddForm(false);
                        setNewTaskTitle("");
                      }}
                    />
                  </View>
                  <View className="flex-1">
                    <Button
                      size="sm"
                      label="Thêm"
                      loading={isAdding}
                      onPress={handleAdd}
                      disabled={!newTaskTitle.trim()}
                    />
                  </View>
                </View>
              </Card>
            </View>
          ) : (
            <Pressable
              onPress={() => setShowAddForm(true)}
              className="flex-row items-center justify-center mt-4 py-3 bg-primary-50 rounded-xl"
            >
              <Plus size={20} color={colors.primary.DEFAULT} />
              <Text className="font-body-medium text-button-sm text-primary-dark ml-2">
                Thêm task
              </Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Task Row ────────────────────────────────────────────

function TaskRow({
  item,
  onToggle,
  onDelete,
}: {
  item: ChecklistItem;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const isDone = item.completion?.completed ?? false;
  const sourceEmoji: Record<string, string> = {
    supplement: "💊",
    medicine: "💊",
    feeding: "🍼",
    activity: "🎨",
    learning: "📚",
    custom: "📝",
    vaccination: "💉",
    doctor_visit: "🏥",
  };

  return (
    <Card padding="md" className="mb-2">
      <View className="flex-row items-center">
        <Checkbox
          checked={isDone}
          onChange={() => onToggle()}
          size="md"
        />
        <View className="flex-1 ml-3">
          <Text
            className={`font-body text-body ${
              isDone ? "text-text-light line-through" : "text-text"
            }`}
          >
            {item.title}
          </Text>
          <View className="flex-row items-center gap-2 mt-0.5">
            {item.task_source && (
              <Emoji size={12}>
                {sourceEmoji[item.task_source] ?? "📋"}
              </Emoji>
            )}
            {item.scheduled_time && (
              <Text className="font-body text-small text-text-secondary">
                {item.scheduled_time}
              </Text>
            )}
          </View>
        </View>

        {item.task_source === "custom" && (
          <Pressable
            onPress={onDelete}
            className="w-8 h-8 items-center justify-center"
            hitSlop={8}
          >
            <Trash2 size={16} color="#D4564A" />
          </Pressable>
        )}
      </View>
    </Card>
  );
}
