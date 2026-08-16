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
import { ChevronLeft, Check, Clock, AlertTriangle, X, Syringe, ClipboardList, BarChart3 } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { useChildren } from "@/hooks/useChildren";
import { useVaccination } from "@/hooks/useVaccination";
import type { VaccineItem } from "@/hooks/useVaccination";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, StatCard, SectionHeader, EmptyState, SkeletonList } from "@/components/shared";
import { Badge, Button } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";

export default function VaccinesScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const {
    items,
    doneCount,
    overdueCount,
    totalCount,
    byMonth,
    getScheduledDate,
    isLoading,
    markDone,
    markSkipped,
  } = useVaccination(activeChildId, activeChild?.date_of_birth ?? null);

  const [markingId, setMarkingId] = useState<string | null>(null);
  const [batchNumber, setBatchNumber] = useState("");
  const [location, setLocation] = useState("");

  const handleMarkDone = async (item: VaccineItem) => {
    if (markingId === item.id) {
      // Confirm with details
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const { error } = await markDone(item.id, {
        batch_number: batchNumber || undefined,
        location: location || undefined,
      });
      if (error) toast.error("Không thể lưu");
      else toast.success(`Đã tiêm: ${item.name}`);
      setMarkingId(null);
      setBatchNumber("");
      setLocation("");
    } else {
      setMarkingId(item.id);
    }
  };

  const handleSkip = (item: VaccineItem) => {
    Alert.alert("Bỏ qua", `Bỏ qua mũi ${item.name}?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Bỏ qua",
        style: "destructive",
        onPress: async () => {
          await markSkipped(item.id);
          toast.info(`Đã bỏ qua ${item.name}`);
        },
      },
    ]);
  };

  const grouped = byMonth();
  const monthKeys = Object.keys(grouped)
    .map(Number)
    .sort((a, b) => a - b);

  const today = format(new Date(), "yyyy-MM-dd");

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
          <Text className="font-heading text-h2 text-text flex-1">Tiêm chủng</Text>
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
          {/* Stats */}
          {isLoading ? (
            <View className="mt-4">
              <SkeletonList count={4} showStats />
            </View>
          ) : (
          <View className="mt-4">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-3"
            >
              <StatCard icon={Syringe} value={`${doneCount}/${totalCount}`} label="Đã tiêm" color="sage" />
              {overdueCount > 0 && (
                <StatCard icon={AlertTriangle} value={`${overdueCount}`} label="Quá hạn" color="coral" />
              )}
              <StatCard
                icon={ClipboardList}
                value={`${totalCount - doneCount}`}
                label="Còn lại"
                color="sky"
              />
            </ScrollView>
          </View>
          )}

          {/* Timeline by month */}
          {totalCount === 0 ? (
            <EmptyState
              icon={Syringe}
              title="Chưa có dữ liệu"
              description="Lịch tiêm chủng BYT sẽ được tải từ seed data"
            />
          ) : (
            monthKeys.map((month) => {
              const monthItems = grouped[month];
              const monthLabel =
                month === 0 ? "Sơ sinh" : month < 12 ? `${month} tháng` : `${month} tháng`;

              return (
                <View key={month} className="mt-4">
                  <SectionHeader title={monthLabel} />
                  {monthItems.map((item) => (
                    <VaccineRow
                      key={item.id}
                      item={item}
                      scheduledDate={getScheduledDate(item.scheduled_month)}
                      today={today}
                      isExpanded={markingId === item.id}
                      batchNumber={batchNumber}
                      setBatchNumber={setBatchNumber}
                      location={location}
                      setLocation={setLocation}
                      onMarkDone={() => handleMarkDone(item)}
                      onSkip={() => handleSkip(item)}
                      onCancel={() => setMarkingId(null)}
                    />
                  ))}
                </View>
              );
            })
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function VaccineRow({
  item,
  scheduledDate,
  today,
  isExpanded,
  batchNumber,
  setBatchNumber,
  location,
  setLocation,
  onMarkDone,
  onSkip,
  onCancel,
}: {
  item: VaccineItem;
  scheduledDate: string | null;
  today: string;
  isExpanded: boolean;
  batchNumber: string;
  setBatchNumber: (v: string) => void;
  location: string;
  setLocation: (v: string) => void;
  onMarkDone: () => void;
  onSkip: () => void;
  onCancel: () => void;
}) {
  const status = item.record?.status;
  const isDone = status === "done";
  const isSkipped = status === "skipped";
  const isOverdue = !isDone && !isSkipped && scheduledDate ? scheduledDate < today : false;
  const isFree = item.vaccine_type === "free";

  return (
    <Card padding="md" className="mb-2">
      <View className="flex-row items-center">
        {/* Status icon */}
        <View
          className={`w-10 h-10 rounded-full items-center justify-center ${
            isDone
              ? "bg-sage-light"
              : isSkipped
                ? "bg-surface-alt"
                : isOverdue
                  ? "bg-coral-light"
                  : "bg-sky-light"
          }`}
        >
          {isDone ? (
            <Check size={20} color={colors.sage.dark} />
          ) : isSkipped ? (
            <X size={20} color="#B8AFA6" />
          ) : isOverdue ? (
            <AlertTriangle size={18} color={colors.coral.dark} />
          ) : (
            <Clock size={18} color={colors.sky.dark} />
          )}
        </View>

        <View className="flex-1 ml-3">
          <View className="flex-row items-center gap-2">
            <Text
              className={`font-body-medium text-body ${
                isDone ? "text-text-light line-through" : isSkipped ? "text-text-light" : "text-text"
              }`}
            >
              {item.name}
            </Text>
            <Badge
              label={isFree ? "Miễn phí" : "Dịch vụ"}
              variant={isFree ? "sage" : "peach"}
              size="sm"
            />
          </View>

          {item.dose_number > 1 && (
            <Text className="font-body text-small text-text-secondary">
              Mũi {item.dose_number}
            </Text>
          )}

          {isDone && item.record?.actual_date && (
            <Text className="font-body text-small text-sage-dark">
              Tiêm ngày {format(new Date(item.record.actual_date), "dd/MM/yyyy")}
              {item.record.location ? ` tại ${item.record.location}` : ""}
            </Text>
          )}

          {isOverdue && (
            <Text className="font-body text-small text-coral-dark">
              Quá hạn — dự kiến {scheduledDate ? format(new Date(scheduledDate), "dd/MM/yyyy") : ""}
            </Text>
          )}

          {!isDone && !isSkipped && !isOverdue && scheduledDate && (
            <Text className="font-body text-small text-text-secondary">
              Dự kiến {format(new Date(scheduledDate), "dd/MM/yyyy")}
            </Text>
          )}
        </View>

        {/* Actions */}
        {!isDone && !isSkipped && (
          <View className="flex-row gap-1.5">
            <Pressable
              onPress={onMarkDone}
              className="w-9 h-9 rounded-full bg-sage-light items-center justify-center"
            >
              <Check size={18} color={colors.sage.dark} />
            </Pressable>
            <Pressable
              onPress={onSkip}
              className="w-9 h-9 rounded-full bg-surface-alt items-center justify-center"
            >
              <X size={18} color="#B8AFA6" />
            </Pressable>
          </View>
        )}
      </View>

      {/* Expanded details for marking done */}
      {isExpanded && (
        <View className="mt-3 pt-3 border-t border-border">
          <TextInput
            value={batchNumber}
            onChangeText={setBatchNumber}
            placeholder="Số lô vaccine (tuỳ chọn)"
            placeholderTextColor="#B8AFA6"
            className="font-body text-body text-text bg-surface rounded-lg px-3 py-2 mb-2"
          />
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Nơi tiêm (tuỳ chọn)"
            placeholderTextColor="#B8AFA6"
            className="font-body text-body text-text bg-surface rounded-lg px-3 py-2 mb-3"
          />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Button variant="secondary" size="sm" label="Huỷ" onPress={onCancel} />
            </View>
            <View className="flex-1">
              <Button size="sm" label="Xác nhận tiêm" onPress={onMarkDone} />
            </View>
          </View>
        </View>
      )}
    </Card>
  );
}
