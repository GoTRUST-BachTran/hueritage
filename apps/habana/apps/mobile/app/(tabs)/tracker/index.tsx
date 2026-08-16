import { useState } from "react";
import { View, Text, ScrollView, Pressable, FlatList, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Check, X, Pause, Plus, ChevronRight, BarChart3, Target, Syringe, Hospital, Baby } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useChildren } from "@/hooks/useChildren";
import { useSupplements } from "@/hooks/useSupplements";
import { useChecklist } from "@/hooks/useChecklist";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState } from "@/components/shared";
import { Badge, Button, Emoji } from "@/components/ui";
import type { IntakeStatus } from "@/lib/database.types";
import { useToastStore } from "@/stores/toast";

type Tab = "supplements" | "growth" | "milestones" | "vaccines" | "health";

const tabs: { key: Tab; label: string; icon: string }[] = [
  { key: "supplements", label: "Vitamin", icon: "💊" },
  { key: "growth", label: "Tăng trưởng", icon: "📊" },
  { key: "milestones", label: "Mốc", icon: "🎯" },
  { key: "vaccines", label: "Tiêm chủng", icon: "💉" },
  { key: "health", label: "Sức khoẻ", icon: "🏥" },
];

const dailyLinks = [
  { key: "checklist", label: "Checklist", emoji: "✅", route: "/(tabs)/tracker/checklist" },
  { key: "sleep", label: "Giấc ngủ", emoji: "😴", route: "/(tabs)/tracker/sleep" },
  { key: "diaper", label: "Tã", emoji: "🧷", route: "/(tabs)/tracker/diaper" },
  { key: "feeding", label: "Bữa ăn", emoji: "🍼", route: "/(tabs)/tracker/feeding" },
] as const;

export default function TrackerScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("supplements");
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const { childSupplements, todayLogs, presets, isLoading, activateSupplement, deactivateSupplement, logIntake } =
    useSupplements(activeChildId);
  const toast = useToastStore();

  const activeSupplements = childSupplements.filter((cs) => cs.is_active);
  const inactivePresets = presets.filter(
    (p) => !childSupplements.some((cs) => cs.supplement_id === p.id && cs.is_active)
  );

  const getLogStatus = (supplementId: string): IntakeStatus | null => {
    const log = todayLogs.find((l) => l.supplement_id === supplementId);
    return log?.status ?? null;
  };

  const handleLog = async (supplementId: string, status: IntakeStatus, name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logIntake(supplementId, status);
    if (status === "taken") {
      toast.success(`Đã ghi nhận uống ${name} ✓`);
    }
  };

  const handleActivate = async (supplementId: string) => {
    await activateSupplement(supplementId);
    toast.info("Đã thêm vào danh sách");
  };

  const handleDeactivate = async (supplementId: string, name: string) => {
    Alert.alert("Tạm ngưng", `Tạm ngưng ${name}?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Tạm ngưng",
        style: "destructive",
        onPress: async () => {
          await deactivateSupplement(supplementId);
          toast.info(`Đã tạm ngưng ${name}`);
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-5 pt-4">
        <Text className="font-heading text-h1 text-text">Theo dõi</Text>
        <ChildSwitcher
          children={children}
          activeChildId={activeChildId}
          onSwitch={setActiveChild}
        />
      </View>

      {/* Daily Tracking Links */}
      <View className="px-5 pb-3">
        <View className="flex-row gap-2">
          {dailyLinks.map((link) => (
            <Pressable
              key={link.key}
              onPress={() => router.push(link.route as any)}
              className="flex-1 bg-surface rounded-xl py-3 items-center"
            >
              <Emoji size={18}>{link.emoji}</Emoji>
              <Text className="font-body text-small text-text-secondary mt-0.5">
                {link.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Tab Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5 pb-3"
        className="max-h-12"
      >
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            className={`flex-row items-center h-9 px-4 rounded-full ${
              activeTab === tab.key
                ? "bg-primary-100 border border-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Emoji size={14} style={{ marginRight: 6 }}>{tab.icon}</Emoji>
            <Text
              className={`font-body-medium text-button-sm ${
                activeTab === tab.key ? "text-primary-dark" : "text-text-secondary"
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "supplements" && (
          <SupplementsTab
            activeSupplements={activeSupplements}
            inactivePresets={inactivePresets}
            getLogStatus={getLogStatus}
            onLog={handleLog}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
            isLoading={isLoading}
            hasChild={!!activeChild}
          />
        )}
        {activeTab === "growth" && (
          <NavigateCard icon={BarChart3} title="Tăng trưởng" description="Cân nặng, chiều cao, vòng đầu theo WHO" onPress={() => router.push("/(tabs)/tracker/growth" as any)} />
        )}
        {activeTab === "milestones" && (
          <NavigateCard icon={Target} title="Mốc phát triển" description="Theo dõi mốc phát triển CDC/WHO" onPress={() => router.push("/(tabs)/tracker/milestones" as any)} />
        )}
        {activeTab === "vaccines" && (
          <NavigateCard icon={Syringe} title="Tiêm chủng" description="Lịch tiêm chủng theo BYT Việt Nam" onPress={() => router.push("/(tabs)/tracker/vaccines" as any)} />
        )}
        {activeTab === "health" && (
          <NavigateCard icon={Hospital} title="Sức khoẻ" description="Triệu chứng, khám bệnh, thuốc" onPress={() => router.push("/(tabs)/tracker/health" as any)} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Supplements Tab ─────────────────────────────────────

function SupplementsTab({
  activeSupplements,
  inactivePresets,
  getLogStatus,
  onLog,
  onActivate,
  onDeactivate,
  isLoading,
  hasChild,
}: {
  activeSupplements: any[];
  inactivePresets: any[];
  getLogStatus: (id: string) => IntakeStatus | null;
  onLog: (id: string, status: IntakeStatus, name: string) => void;
  onActivate: (id: string) => void;
  onDeactivate: (id: string, name: string) => void;
  isLoading: boolean;
  hasChild: boolean;
}) {
  if (!hasChild) {
    return (
      <EmptyState
        icon={Baby}
        title="Chưa có bé"
        description="Thêm bé trước để theo dõi vitamin"
      />
    );
  }

  return (
    <View className="gap-4">
      {/* Active Supplements */}
      <SectionHeader title={`Đang dùng (${activeSupplements.length})`} />
      {activeSupplements.length === 0 ? (
        <Card>
          <Text className="font-body text-body text-text-secondary text-center py-4">
            Chưa có vitamin nào. Thêm từ danh sách bên dưới.
          </Text>
        </Card>
      ) : (
        activeSupplements.map((cs) => {
          const name = cs.supplements?.name ?? "Supplement";
          const dose = cs.custom_dose ?? cs.supplements?.default_dose;
          const status = getLogStatus(cs.supplement_id);

          return (
            <Card key={cs.id} padding="md">
              <View className="flex-row items-center">
                {/* Info */}
                <View className="flex-1">
                  <Text className="font-body-medium text-body text-text">{name}</Text>
                  {dose && (
                    <Text className="font-body text-caption text-text-secondary mt-0.5">
                      Liều: {dose}
                    </Text>
                  )}
                </View>

                {/* Status / Actions */}
                {status === "taken" ? (
                  <Badge label="Đã uống" variant="sage" icon="✓" />
                ) : status === "missed" ? (
                  <Badge label="Bỏ lỡ" variant="coral" />
                ) : (
                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={() => onLog(cs.supplement_id, "taken", name)}
                      className="w-10 h-10 rounded-full bg-sage-light items-center justify-center"
                    >
                      <Check size={20} color="#4A9A4A" />
                    </Pressable>
                    <Pressable
                      onPress={() => onLog(cs.supplement_id, "missed", name)}
                      className="w-10 h-10 rounded-full bg-coral-light items-center justify-center"
                    >
                      <X size={20} color="#D4564A" />
                    </Pressable>
                    <Pressable
                      onPress={() => onLog(cs.supplement_id, "postponed", name)}
                      className="w-10 h-10 rounded-full bg-peach-light items-center justify-center"
                    >
                      <Pause size={18} color="#D4824A" />
                    </Pressable>
                  </View>
                )}
              </View>

              {/* Long press to deactivate */}
              <Pressable
                onLongPress={() => onDeactivate(cs.supplement_id, name)}
                className="mt-2"
              >
                <Text className="font-body text-small text-text-light text-center">
                  Nhấn giữ để tạm ngưng
                </Text>
              </Pressable>
            </Card>
          );
        })
      )}

      {/* Available Presets */}
      {inactivePresets.length > 0 && (
        <>
          <SectionHeader title="Thêm vitamin" />
          {inactivePresets.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => onActivate(p.id)}
              className="flex-row items-center bg-surface rounded-xl p-4 mb-2"
            >
              <View className="w-8 h-8 rounded-full bg-mint-light items-center justify-center mr-3">
                <Plus size={18} color="#3AAA96" />
              </View>
              <View className="flex-1">
                <Text className="font-body-medium text-body text-text">{p.name}</Text>
                {p.default_dose && (
                  <Text className="font-body text-caption text-text-secondary">
                    {p.default_dose}
                  </Text>
                )}
              </View>
              <ChevronRight size={18} color="#B8AFA6" />
            </Pressable>
          ))}
        </>
      )}
    </View>
  );
}

// ─── Navigate Card ───────────────────────────────────────

function NavigateCard({
  icon: Icon,
  title,
  description,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} padding="lg">
      <View className="items-center py-4">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-light mb-3">
          <Icon size={32} color="#D4922B" />
        </View>
        <Text className="font-heading text-h3 text-text">{title}</Text>
        <Text className="font-body text-caption text-text-secondary mt-1 text-center">
          {description}
        </Text>
        <View className="mt-3 flex-row items-center">
          <Text className="font-body-medium text-button-sm text-primary-dark">Mở →</Text>
        </View>
      </View>
    </Card>
  );
}
