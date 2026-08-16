import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  MessageCircle,
  HelpCircle,
  Bell,
  Users,
  Baby,
  User,
  KeyRound,
  BellRing,
  LogOut,
  ChevronRight,
  Share2,
  Copy,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import { supabase } from "@/lib/supabase";
import { useProfile } from "@/hooks/useProfile";
import { useFamily } from "@/hooks/useFamily";
import { useChildren } from "@/hooks/useChildren";
import { useAuthStore } from "@/stores/auth";
import { useToastStore } from "@/stores/toast";
import { Avatar, Divider, Emoji } from "@/components/ui";
import { SectionHeader, Card } from "@/components/shared";

export default function MoreScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const { family, members, generateInviteCode } = useFamily();
  const { children } = useChildren();
  const toast = useToastStore();

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có muốn đăng xuất?", [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Đăng xuất",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
          useAuthStore.getState().setSession(null);
        },
      },
    ]);
  };

  const handleCopyInvite = async () => {
    if (family?.invite_code) {
      await Clipboard.setStringAsync(family.invite_code);
      toast.success("Đã sao chép mã mời");
    } else {
      const { code } = await generateInviteCode();
      if (code) {
        await Clipboard.setStringAsync(code);
        toast.success(`Mã mời: ${code} — đã sao chép`);
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-4">
          <Text className="font-heading text-h1 text-text">Thêm</Text>
        </View>

        {/* Profile Card */}
        <View className="px-5 mt-4">
          <Card onPress={() => router.push("/(tabs)/more/profile")}>
            <View className="flex-row items-center">
              <Avatar
                uri={profile?.avatar_url}
                name={profile?.display_name ?? "?"}
                size="lg"
              />
              <View className="ml-4 flex-1">
                <Text className="font-heading text-h3 text-text">
                  {profile?.display_name ?? "Chưa đặt tên"}
                </Text>
                <Text className="font-body text-caption text-text-secondary mt-0.5">
                  {profile?.role_label ?? "Thành viên"}
                </Text>
              </View>
              <ChevronRight size={20} color="#B8AFA6" />
            </View>
          </Card>
        </View>

        {/* Family Section */}
        <View className="px-5 mt-6">
          <SectionHeader title="Gia đình" />
          <Card>
            {/* Family Name */}
            <View className="flex-row items-center mb-3">
              <Users size={20} color="#8B8178" />
              <Text className="font-body-medium text-body text-text ml-3 flex-1">
                {family?.name ?? "Chưa có gia đình"}
              </Text>
              <Text className="font-body text-caption text-text-secondary">
                {members.length} thành viên
              </Text>
            </View>

            <Divider />

            {/* Members */}
            <View className="mt-3 gap-2">
              {members.map((m) => (
                <View key={m.id} className="flex-row items-center">
                  <Avatar
                    uri={m.profiles?.avatar_url}
                    name={m.profiles?.display_name ?? "?"}
                    size="sm"
                  />
                  <Text className="font-body text-body text-text ml-3 flex-1">
                    {m.profiles?.display_name}
                  </Text>
                  <Text className="font-body text-caption text-text-secondary">
                    {m.role === "owner" ? "Chủ" : m.role === "co_parent" ? "Bố/Mẹ" : "Ông/Bà"}
                  </Text>
                </View>
              ))}
            </View>

            <Divider />

            {/* Invite */}
            <Pressable
              onPress={handleCopyInvite}
              className="flex-row items-center mt-3"
            >
              <Share2 size={18} color="#D4922B" />
              <Text className="font-body-medium text-body text-primary-dark ml-2 flex-1">
                Mời thành viên
              </Text>
              {family?.invite_code && (
                <View className="flex-row items-center gap-1">
                  <Text className="font-mono text-caption text-text-secondary">
                    {family.invite_code}
                  </Text>
                  <Copy size={14} color="#B8AFA6" />
                </View>
              )}
            </Pressable>
          </Card>
        </View>

        {/* Children Section */}
        <View className="px-5 mt-6">
          <SectionHeader
            title="Bé"
            action={{
              label: "+ Thêm bé",
              onPress: () => router.push("/(onboarding)/add-child"),
            }}
          />
          <Card>
            {children.length === 0 ? (
              <Text className="font-body text-body text-text-secondary text-center py-4">
                Chưa có bé nào
              </Text>
            ) : (
              <View className="gap-3">
                {children.map((child) => (
                  <Pressable
                    key={child.id}
                    onPress={() => router.push({ pathname: "/(tabs)/more/child-edit", params: { id: child.id } })}
                    className="flex-row items-center"
                  >
                    <Avatar uri={child.avatar_url} name={child.name} size="md" />
                    <View className="ml-3 flex-1">
                      <Text className="font-body-medium text-body text-text">{child.name}</Text>
                      <Text className="font-body text-caption text-text-secondary">
                        <Emoji size={14}>{child.gender === "male" ? "👦" : "👧"}</Emoji> {child.date_of_birth}
                      </Text>
                    </View>
                    <ChevronRight size={18} color="#B8AFA6" />
                  </Pressable>
                ))}
              </View>
            )}
          </Card>
        </View>

        {/* Settings */}
        <View className="px-5 mt-6">
          <SectionHeader title="Cài đặt" />
          <Card padding="sm">
            <MenuItem
              icon={KeyRound}
              label="Đổi mã PIN"
              onPress={() => router.push("/(tabs)/more/change-pin")}
            />
            <Divider inset />
            <MenuItem
              icon={BellRing}
              label="Thông báo"
              onPress={() => router.push("/(tabs)/more/notifications")}
            />
            <Divider inset />
            <MenuItem
              icon={MessageCircle}
              label="AI Chat"
              onPress={() => router.push("/(tabs)/more/ai-chat" as any)}
            />
            <Divider inset />
            <MenuItem
              icon={HelpCircle}
              label="Hỏi đáp cộng đồng"
              onPress={() => router.push("/(tabs)/more/community" as any)}
            />
          </Card>
        </View>

        {/* Logout */}
        <View className="px-5 mt-6">
          <Pressable
            onPress={handleLogout}
            className="flex-row items-center justify-center bg-coral-light rounded-xl py-4"
          >
            <LogOut size={20} color="#D4564A" />
            <Text className="font-body-semibold text-button text-coral-dark ml-2">
              Đăng xuất
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onPress,
}: {
  icon: any;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center px-4 py-3.5">
      <Icon size={20} color="#8B8178" />
      <Text className="font-body text-body text-text ml-3 flex-1">{label}</Text>
      <ChevronRight size={18} color="#B8AFA6" />
    </Pressable>
  );
}
