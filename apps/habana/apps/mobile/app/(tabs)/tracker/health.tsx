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
  Thermometer,
  Stethoscope,
  Pill,
  Hospital,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { format } from "date-fns";
import { useChildren } from "@/hooks/useChildren";
import { useHealth } from "@/hooks/useHealth";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState, SkeletonList, SwipeToDelete } from "@/components/shared";
import { Badge, Button, Emoji } from "@/components/ui";
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";
import type { Severity, MedicineFrequency, HealthRecord, DoctorVisit, Medicine } from "@/lib/database.types";

type Tab = "symptoms" | "visits" | "medicines";

const severityConfig: Record<Severity, { label: string; color: string; badge: "sage" | "peach" | "coral" }> = {
  mild: { label: "Nhẹ", color: "sage", badge: "sage" },
  moderate: { label: "Vừa", color: "peach", badge: "peach" },
  severe: { label: "Nặng", color: "coral", badge: "coral" },
};

const freqLabels: Record<MedicineFrequency, string> = {
  once_daily: "1 lần/ngày",
  twice_daily: "2 lần/ngày",
  three_daily: "3 lần/ngày",
  as_needed: "Khi cần",
};

const COMMON_SYMPTOMS = ["Sốt", "Ho", "Sổ mũi", "Nôn", "Tiêu chảy", "Phát ban", "Quấy khóc", "Bỏ bú"];

export default function HealthScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const { children, activeChildId, setActiveChild } = useChildren();
  const {
    healthRecords,
    doctorVisits,
    medicines,
    activeMedicines,
    isLoading,
    addHealthRecord,
    deleteHealthRecord,
    addDoctorVisit,
    deleteDoctorVisit,
    addMedicine,
    stopMedicine,
  } = useHealth(activeChildId);

  const [activeTab, setActiveTab] = useState<Tab>("symptoms");

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ChevronLeft size={24} color={colors.text.DEFAULT} />
        </Pressable>
        <Text className="font-heading text-h2 text-text flex-1">Sức khoẻ</Text>
      </View>

      <View className="px-5">
        <ChildSwitcher
          children={children}
          activeChildId={activeChildId}
          onSwitch={setActiveChild}
        />
      </View>

      {/* Tabs */}
      <View className="flex-row gap-2 px-5 mt-2 mb-2">
        {([
          { key: "symptoms" as Tab, label: "Triệu chứng", emoji: "🤒" },
          { key: "visits" as Tab, label: "Khám bệnh", emoji: "🏥" },
          { key: "medicines" as Tab, label: "Thuốc", emoji: "💊" },
        ]).map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 rounded-lg items-center ${
              activeTab === tab.key
                ? "bg-primary-100 border border-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Text className="text-small">
              <Emoji size={12}>{tab.emoji}</Emoji> {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {isLoading ? (
          <View className="mt-2">
            <SkeletonList count={4} showStats={false} />
          </View>
        ) : (
        <>
        {activeTab === "symptoms" && (
          <SymptomsTab
            records={healthRecords}
            onAdd={addHealthRecord}
            onDelete={deleteHealthRecord}
            toast={toast}
          />
        )}
        {activeTab === "visits" && (
          <VisitsTab
            visits={doctorVisits}
            onAdd={addDoctorVisit}
            onDelete={deleteDoctorVisit}
            toast={toast}
          />
        )}
        {activeTab === "medicines" && (
          <MedicinesTab
            medicines={medicines}
            activeMedicines={activeMedicines}
            onAdd={addMedicine}
            onStop={stopMedicine}
            toast={toast}
          />
        )}
        </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Symptoms Tab ────────────────────────────────────────

function SymptomsTab({
  records,
  onAdd,
  onDelete,
  toast,
}: {
  records: HealthRecord[];
  onAdd: (input: any) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
  toast: any;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [temp, setTemp] = useState("");
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [notes, setNotes] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleAdd = async () => {
    if (selectedSymptoms.length === 0 && !temp) {
      toast.error("Chọn triệu chứng hoặc nhập nhiệt độ");
      return;
    }
    setIsAdding(true);
    const { error } = await onAdd({
      symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : undefined,
      temperature_c: temp ? parseFloat(temp) : undefined,
      severity: severity ?? undefined,
      notes: notes || undefined,
    });
    setIsAdding(false);
    if (error) toast.error("Không thể lưu");
    else {
      toast.success("Đã ghi nhận");
      setShowAdd(false);
      setSelectedSymptoms([]);
      setTemp("");
      setSeverity(null);
      setNotes("");
    }
  };

  const handleDelete = async (id: string) => {
    await onDelete(id);
    toast.info("Đã xoá");
  };

  return (
    <View>
      {showAdd ? (
        <View className="mt-2">
          <Card padding="md">
            <Text className="font-body-medium text-body text-text mb-3">Ghi triệu chứng</Text>

            <View className="flex-row flex-wrap gap-2 mb-3">
              {COMMON_SYMPTOMS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => toggleSymptom(s)}
                  className={`px-3 py-1.5 rounded-full ${
                    selectedSymptoms.includes(s)
                      ? "bg-coral-light border border-coral"
                      : "bg-surface border border-border"
                  }`}
                >
                  <Text className="text-small">{s}</Text>
                </Pressable>
              ))}
            </View>

            <View className="flex-row items-center gap-3 mb-3">
              <Thermometer size={18} color={colors.coral.dark} />
              <TextInput
                value={temp}
                onChangeText={setTemp}
                placeholder="Nhiệt độ °C (VD: 38.5)"
                placeholderTextColor="#B8AFA6"
                keyboardType="decimal-pad"
                className="flex-1 font-body text-body text-text bg-surface rounded-lg px-3 py-2"
              />
            </View>

            <Text className="font-body text-caption text-text-secondary mb-2">Mức độ:</Text>
            <View className="flex-row gap-2 mb-3">
              {(Object.entries(severityConfig) as [Severity, typeof severityConfig.mild][]).map(
                ([key, cfg]) => (
                  <Pressable
                    key={key}
                    onPress={() => setSeverity(severity === key ? null : key)}
                    className={`flex-1 py-2 rounded-lg items-center ${
                      severity === key
                        ? `bg-${cfg.color}-light border border-${cfg.color}`
                        : "bg-surface border border-border"
                    }`}
                  >
                    <Text className="text-small">{cfg.label}</Text>
                  </Pressable>
                )
              )}
            </View>

            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Ghi chú"
              placeholderTextColor="#B8AFA6"
              className="font-body text-body text-text bg-surface rounded-lg px-3 py-2 mb-3"
            />

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button variant="secondary" size="sm" label="Huỷ" onPress={() => setShowAdd(false)} />
              </View>
              <View className="flex-1">
                <Button size="sm" label="Lưu" loading={isAdding} onPress={handleAdd} />
              </View>
            </View>
          </Card>
        </View>
      ) : (
        <Pressable
          onPress={() => setShowAdd(true)}
          className="flex-row items-center justify-center mt-2 py-3 bg-coral-light/50 rounded-xl"
        >
          <Plus size={20} color={colors.coral.dark} />
          <Text className="font-body-medium text-button-sm text-coral-dark ml-2">
            Ghi triệu chứng
          </Text>
        </Pressable>
      )}

      <View className="mt-4">
        <SectionHeader title={`Lịch sử (${records.length})`} />
        {records.length === 0 ? (
          <EmptyState icon={Thermometer} title="Chưa có ghi nhận" description="Bé khoẻ mạnh!" />
        ) : (
          records.map((r) => (
            <SwipeToDelete key={r.id} onDelete={() => handleDelete(r.id)} style={{ marginBottom: 8 }}>
              <Card padding="md">
                <View className="flex-row items-center">
                  <View className="flex-1">
                    <Text className="font-body-medium text-body text-text">
                      {format(new Date(r.date), "dd/MM HH:mm")}
                    </Text>
                    <View className="flex-row flex-wrap gap-1 mt-1">
                      {r.symptoms?.map((s) => (
                        <Badge key={s} label={s} variant="coral" size="sm" />
                      ))}
                      {r.temperature_c && (
                        <Badge
                          label={`${r.temperature_c}°C`}
                          variant={r.temperature_c >= 38 ? "coral" : "neutral"}
                          size="sm"
                        />
                      )}
                      {r.severity && (
                        <Badge label={severityConfig[r.severity].label} variant={severityConfig[r.severity].badge} size="sm" />
                      )}
                    </View>
                  </View>
                </View>
              </Card>
            </SwipeToDelete>
          ))
        )}
      </View>
    </View>
  );
}

// ─── Visits Tab ──────────────────────────────────────────

function VisitsTab({
  visits,
  onAdd,
  onDelete,
  toast,
}: {
  visits: DoctorVisit[];
  onAdd: (input: any) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
  toast: any;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [doctorName, setDoctorName] = useState("");
  const [facility, setFacility] = useState("");
  const [reason, setReason] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [prescription, setPrescription] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    setIsAdding(true);
    const { error } = await onAdd({
      visit_date: format(new Date(), "yyyy-MM-dd"),
      doctor_name: doctorName || undefined,
      facility: facility || undefined,
      reason: reason || undefined,
      diagnosis: diagnosis || undefined,
      prescription: prescription || undefined,
    });
    setIsAdding(false);
    if (error) toast.error("Không thể lưu");
    else {
      toast.success("Đã ghi nhận lần khám");
      setShowAdd(false);
      setDoctorName("");
      setFacility("");
      setReason("");
      setDiagnosis("");
      setPrescription("");
    }
  };

  const handleDelete = async (id: string) => {
    await onDelete(id);
    toast.info("Đã xoá");
  };

  return (
    <View>
      {showAdd ? (
        <View className="mt-2">
          <Card padding="md">
            <Text className="font-body-medium text-body text-text mb-3">Ghi lần khám</Text>
            <View className="gap-2 mb-3">
              <TextInput value={doctorName} onChangeText={setDoctorName} placeholder="Bác sĩ" placeholderTextColor="#B8AFA6" className="font-body text-body text-text bg-surface rounded-lg px-3 py-2" />
              <TextInput value={facility} onChangeText={setFacility} placeholder="Cơ sở y tế" placeholderTextColor="#B8AFA6" className="font-body text-body text-text bg-surface rounded-lg px-3 py-2" />
              <TextInput value={reason} onChangeText={setReason} placeholder="Lý do khám" placeholderTextColor="#B8AFA6" className="font-body text-body text-text bg-surface rounded-lg px-3 py-2" />
              <TextInput value={diagnosis} onChangeText={setDiagnosis} placeholder="Chẩn đoán" placeholderTextColor="#B8AFA6" className="font-body text-body text-text bg-surface rounded-lg px-3 py-2" />
              <TextInput value={prescription} onChangeText={setPrescription} placeholder="Đơn thuốc" placeholderTextColor="#B8AFA6" className="font-body text-body text-text bg-surface rounded-lg px-3 py-2" multiline />
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1"><Button variant="secondary" size="sm" label="Huỷ" onPress={() => setShowAdd(false)} /></View>
              <View className="flex-1"><Button size="sm" label="Lưu" loading={isAdding} onPress={handleAdd} /></View>
            </View>
          </Card>
        </View>
      ) : (
        <Pressable onPress={() => setShowAdd(true)} className="flex-row items-center justify-center mt-2 py-3 bg-sky-light/50 rounded-xl">
          <Plus size={20} color={colors.sky.dark} />
          <Text className="font-body-medium text-button-sm text-sky-dark ml-2">Thêm lần khám</Text>
        </Pressable>
      )}

      <View className="mt-4">
        <SectionHeader title={`Lịch sử khám (${visits.length})`} />
        {visits.length === 0 ? (
          <EmptyState icon={Hospital} title="Chưa có lần khám" description="Ghi nhận khi đưa bé đi khám" />
        ) : (
          visits.map((v) => (
            <SwipeToDelete key={v.id} onDelete={() => handleDelete(v.id)} message="Xoá lần khám này?" style={{ marginBottom: 8 }}>
              <Card padding="md">
                <View className="flex-row items-center">
                  <Stethoscope size={20} color={colors.sky.dark} />
                  <View className="flex-1 ml-3">
                    <Text className="font-body-medium text-body text-text">
                      {format(new Date(v.visit_date), "dd/MM/yyyy")}
                      {v.facility ? ` — ${v.facility}` : ""}
                    </Text>
                    {v.reason && <Text className="font-body text-caption text-text-secondary">{v.reason}</Text>}
                    {v.diagnosis && <Badge label={v.diagnosis} variant="sky" size="sm" />}
                  </View>
                </View>
              </Card>
            </SwipeToDelete>
          ))
        )}
      </View>
    </View>
  );
}

// ─── Medicines Tab ───────────────────────────────────────

function MedicinesTab({
  medicines,
  activeMedicines,
  onAdd,
  onStop,
  toast,
}: {
  medicines: Medicine[];
  activeMedicines: Medicine[];
  onAdd: (input: any) => Promise<any>;
  onStop: (id: string) => Promise<any>;
  toast: any;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState<MedicineFrequency>("twice_daily");
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    if (!name.trim()) { toast.error("Nhập tên thuốc"); return; }
    setIsAdding(true);
    const { error } = await onAdd({
      name: name.trim(),
      dosage: dosage || undefined,
      frequency,
      start_date: format(new Date(), "yyyy-MM-dd"),
    });
    setIsAdding(false);
    if (error) toast.error("Không thể lưu");
    else {
      toast.success("Đã thêm thuốc");
      setShowAdd(false);
      setName("");
      setDosage("");
    }
  };

  const handleStop = (m: Medicine) => {
    Alert.alert("Ngưng thuốc", `Ngưng ${m.name}?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Ngưng",
        onPress: async () => {
          await onStop(m.id);
          toast.info(`Đã ngưng ${m.name}`);
        },
      },
    ]);
  };

  return (
    <View>
      {/* Active Medicines */}
      {activeMedicines.length > 0 && (
        <View className="mt-2">
          <SectionHeader title={`Đang dùng (${activeMedicines.length})`} />
          {activeMedicines.map((m) => (
            <Card key={m.id} padding="md" className="mb-2">
              <View className="flex-row items-center">
                <Pill size={20} color={colors.lilac.dark} />
                <View className="flex-1 ml-3">
                  <Text className="font-body-medium text-body text-text">{m.name}</Text>
                  <Text className="font-body text-caption text-text-secondary">
                    {m.dosage ? `${m.dosage} · ` : ""}{freqLabels[m.frequency]}
                  </Text>
                </View>
                <Pressable onPress={() => handleStop(m)} className="px-3 py-1.5 bg-coral-light rounded-full">
                  <Text className="font-body text-small text-coral-dark">Ngưng</Text>
                </Pressable>
              </View>
            </Card>
          ))}
        </View>
      )}

      {showAdd ? (
        <View className="mt-2">
          <Card padding="md">
            <Text className="font-body-medium text-body text-text mb-3">Thêm thuốc</Text>
            <View className="gap-2 mb-3">
              <TextInput value={name} onChangeText={setName} placeholder="Tên thuốc *" placeholderTextColor="#B8AFA6" className="font-body text-body text-text bg-surface rounded-lg px-3 py-2" />
              <TextInput value={dosage} onChangeText={setDosage} placeholder="Liều lượng (VD: 5ml)" placeholderTextColor="#B8AFA6" className="font-body text-body text-text bg-surface rounded-lg px-3 py-2" />
            </View>
            <Text className="font-body text-caption text-text-secondary mb-2">Tần suất:</Text>
            <View className="flex-row flex-wrap gap-2 mb-3">
              {(Object.entries(freqLabels) as [MedicineFrequency, string][]).map(([key, label]) => (
                <Pressable
                  key={key}
                  onPress={() => setFrequency(key)}
                  className={`px-3 py-1.5 rounded-full ${frequency === key ? "bg-primary-100 border border-primary" : "bg-surface border border-border"}`}
                >
                  <Text className="text-small">{label}</Text>
                </Pressable>
              ))}
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1"><Button variant="secondary" size="sm" label="Huỷ" onPress={() => setShowAdd(false)} /></View>
              <View className="flex-1"><Button size="sm" label="Lưu" loading={isAdding} onPress={handleAdd} /></View>
            </View>
          </Card>
        </View>
      ) : (
        <Pressable onPress={() => setShowAdd(true)} className="flex-row items-center justify-center mt-2 py-3 bg-lilac-light/50 rounded-xl">
          <Plus size={20} color={colors.lilac.dark} />
          <Text className="font-body-medium text-button-sm text-lilac-dark ml-2">Thêm thuốc</Text>
        </Pressable>
      )}

      {/* Past medicines */}
      {medicines.filter((m) => !m.is_active).length > 0 && (
        <View className="mt-4">
          <SectionHeader title="Đã ngưng" />
          {medicines.filter((m) => !m.is_active).map((m) => (
            <Card key={m.id} padding="sm" className="mb-2">
              <View className="flex-row items-center">
                <Pill size={16} color="#B8AFA6" />
                <Text className="font-body text-caption text-text-light ml-2 line-through">{m.name}</Text>
                <Text className="font-body text-small text-text-light ml-2">
                  {m.start_date && format(new Date(m.start_date), "dd/MM")} — {m.end_date && format(new Date(m.end_date), "dd/MM")}
                </Text>
              </View>
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}
