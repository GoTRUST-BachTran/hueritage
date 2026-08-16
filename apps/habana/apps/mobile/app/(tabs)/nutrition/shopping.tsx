import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Plus,
  Trash2,
  Check,
  ShoppingCart,
  List,
  X,
  ClipboardList,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useShoppingList } from "@/hooks/useShoppingList";
import { Card, SectionHeader, EmptyState } from "@/components/shared";
import { Button, Badge, Checkbox } from "@/components/ui"
import { ProgressRing } from "@/components/ui"
import { useToastStore } from "@/stores/toast";
import { colors } from "@/lib/theme";

export default function ShoppingScreen() {
  const router = useRouter();
  const toast = useToastStore();
  const {
    lists,
    activeList,
    isLoading,
    totalItems,
    checkedItems,
    createList,
    addItem,
    toggleItem,
    removeItem,
    deleteList,
    clearChecked,
    setActiveList,
    refetch,
  } = useShoppingList();

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const [showNewList, setShowNewList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const [showAddItem, setShowAddItem] = useState(false);
  const [itemName, setItemName] = useState("");
  const [itemQuantity, setItemQuantity] = useState("");
  const [showListPicker, setShowListPicker] = useState(false);

  const handleCreateList = async () => {
    if (!newListTitle.trim()) return;
    const { error } = await createList(newListTitle.trim());
    if (error) toast.error("Không thể tạo danh sách");
    else {
      toast.success("Đã tạo danh sách mới");
      setNewListTitle("");
      setShowNewList(false);
    }
  };

  const handleAddItem = async () => {
    if (!itemName.trim()) return;
    const { error } = await addItem({
      name: itemName.trim(),
      quantity: itemQuantity.trim() || undefined,
    });
    if (error) toast.error("Không thể thêm");
    else {
      setItemName("");
      setItemQuantity("");
    }
  };

  const handleToggle = async (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleItem(index);
  };

  const handleRemove = (index: number) => {
    Alert.alert("Xoá", `Xoá "${activeList?.items?.[index]?.name}"?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: () => removeItem(index),
      },
    ]);
  };

  const handleDeleteList = () => {
    if (!activeList) return;
    Alert.alert("Xoá danh sách", `Xoá "${activeList.title}"?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          await deleteList(activeList.id);
          toast.info("Đã xoá danh sách");
        },
      },
    ]);
  };

  const handleClearChecked = async () => {
    if (checkedItems === 0) return;
    const { error } = await clearChecked();
    if (!error) toast.success(`Đã xoá ${checkedItems} mục đã mua`);
  };

  // List picker view
  if (showListPicker) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-row items-center px-5 pt-4 pb-2">
          <Pressable onPress={() => setShowListPicker(false)} className="mr-3">
            <ChevronLeft size={24} color={colors.text.DEFAULT} />
          </Pressable>
          <Text className="font-heading text-h2 text-text flex-1">Danh sách</Text>
          <Pressable onPress={() => { setShowListPicker(false); setShowNewList(true); }}>
            <Plus size={24} color={colors.primary.DEFAULT} />
          </Pressable>
        </View>
        <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
          {lists.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="Chưa có danh sách" description="Tạo danh sách mua sắm đầu tiên" />
          ) : (
            lists.map((list) => (
              <Card
                key={list.id}
                padding="md"
                className="mb-2"
                onPress={() => { setActiveList(list); setShowListPicker(false); }}
              >
                <View className="flex-row items-center">
                  <ShoppingCart size={20} color={colors.text.secondary} />
                  <View className="flex-1 ml-3">
                    <Text className="font-body-medium text-body text-text">
                      {list.title || "Không có tiêu đề"}
                    </Text>
                    <Text className="font-body text-small text-text-secondary">
                      {list.items?.length ?? 0} mục
                    </Text>
                  </View>
                  {activeList?.id === list.id && (
                    <Badge label="Đang xem" variant="primary" size="sm" />
                  )}
                </View>
              </Card>
            ))
          )}
        </ScrollView>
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
          <Text className="font-heading text-h2 text-text flex-1">
            Mua sắm
          </Text>
          <Pressable onPress={() => setShowListPicker(true)} className="mr-2">
            <List size={22} color={colors.text.secondary} />
          </Pressable>
          <Pressable onPress={() => setShowNewList(true)}>
            <Plus size={24} color={colors.primary.DEFAULT} />
          </Pressable>
        </View>

        {/* New list form */}
        {showNewList && (
          <View className="px-5 mb-2">
            <Card padding="md">
              <TextInput
                value={newListTitle}
                onChangeText={setNewListTitle}
                placeholder="Tên danh sách (VD: Đồ ăn dặm tuần này)"
                placeholderTextColor="#B8AFA6"
                autoFocus
                className="font-body text-body text-text bg-surface rounded-lg px-3 py-2 mb-3"
                onSubmitEditing={handleCreateList}
              />
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Button variant="secondary" size="sm" label="Huỷ" onPress={() => { setShowNewList(false); setNewListTitle(""); }} />
                </View>
                <View className="flex-1">
                  <Button size="sm" label="Tạo" onPress={handleCreateList} disabled={!newListTitle.trim()} />
                </View>
              </View>
            </Card>
          </View>
        )}

        {!activeList ? (
          <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
            <EmptyState
              icon={ShoppingCart}
              title="Chưa có danh sách"
              description="Tạo danh sách mua sắm để theo dõi những gì cần mua cho bé"
            />
          </ScrollView>
        ) : (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary.DEFAULT} />
            }
          >
            {/* Active list header */}
            <View className="flex-row items-center mt-2 mb-3">
              <Text className="font-body-medium text-body text-text flex-1">
                {activeList.title || "Danh sách"}
              </Text>
              {totalItems > 0 && (
                <View className="flex-row items-center gap-2">
                  <ProgressRing progress={totalItems > 0 ? checkedItems / totalItems : 0} size={28} strokeWidth={3} />
                  <Text className="font-body text-caption text-text-secondary">
                    {checkedItems}/{totalItems}
                  </Text>
                </View>
              )}
            </View>

            {/* Add item inline */}
            <Card padding="md" className="mb-3">
              <View className="flex-row items-center gap-2">
                <TextInput
                  value={itemName}
                  onChangeText={setItemName}
                  placeholder="Thêm mục..."
                  placeholderTextColor="#B8AFA6"
                  className="flex-1 font-body text-body text-text bg-surface rounded-lg px-3 py-2"
                  onSubmitEditing={handleAddItem}
                />
                <TextInput
                  value={itemQuantity}
                  onChangeText={setItemQuantity}
                  placeholder="SL"
                  placeholderTextColor="#B8AFA6"
                  className="w-16 font-body text-body text-text bg-surface rounded-lg px-2 py-2 text-center"
                  onSubmitEditing={handleAddItem}
                />
                <Pressable
                  onPress={handleAddItem}
                  disabled={!itemName.trim()}
                  className={`w-9 h-9 rounded-full items-center justify-center ${
                    itemName.trim() ? "bg-primary" : "bg-border"
                  }`}
                >
                  <Plus size={18} color={itemName.trim() ? "#FFFFFF" : "#B8AFA6"} />
                </Pressable>
              </View>
            </Card>

            {/* Items list — unchecked first */}
            {activeList.items && activeList.items.length > 0 ? (
              <>
                {/* Unchecked items */}
                {activeList.items
                  .map((item, index) => ({ item, index }))
                  .filter(({ item }) => !item.checked)
                  .map(({ item, index }) => (
                    <View key={`${index}-${item.name}`} className="flex-row items-center py-2.5 border-b border-border">
                      <Checkbox
                        checked={false}
                        onChange={() => handleToggle(index)}
                      />
                      <Text className="font-body text-body text-text flex-1 ml-3">
                        {item.name}
                      </Text>
                      {item.quantity && (
                        <Text className="font-body text-caption text-text-secondary mr-3">
                          {item.quantity}{item.unit ? ` ${item.unit}` : ""}
                        </Text>
                      )}
                      <Pressable onPress={() => handleRemove(index)} className="w-8 h-8 items-center justify-center">
                        <X size={16} color={colors.text.light} />
                      </Pressable>
                    </View>
                  ))}

                {/* Checked items */}
                {checkedItems > 0 && (
                  <View className="mt-4">
                    <View className="flex-row items-center mb-2">
                      <Text className="font-body-medium text-caption text-text-secondary flex-1">
                        Đã mua ({checkedItems})
                      </Text>
                      <Pressable onPress={handleClearChecked}>
                        <Text className="font-body text-small text-coral-dark">Xoá tất cả</Text>
                      </Pressable>
                    </View>
                    {activeList.items
                      .map((item, index) => ({ item, index }))
                      .filter(({ item }) => item.checked)
                      .map(({ item, index }) => (
                        <View key={`${index}-${item.name}`} className="flex-row items-center py-2 opacity-50">
                          <Checkbox
                            checked={true}
                            onChange={() => handleToggle(index)}
                          />
                          <Text className="font-body text-body text-text-secondary flex-1 ml-3 line-through">
                            {item.name}
                          </Text>
                          {item.quantity && (
                            <Text className="font-body text-caption text-text-light mr-3">
                              {item.quantity}
                            </Text>
                          )}
                        </View>
                      ))}
                  </View>
                )}
              </>
            ) : (
              <View className="items-center py-8">
                <View className="h-14 w-14 items-center justify-center rounded-full bg-primary-light mb-2">
                  <ClipboardList size={28} color="#D4922B" />
                </View>
                <Text className="font-body text-body text-text-secondary">
                  Danh sách trống — thêm mục đầu tiên
                </Text>
              </View>
            )}

            {/* Actions */}
            <View className="mt-6">
              <Pressable
                onPress={handleDeleteList}
                className="flex-row items-center justify-center py-3"
              >
                <Trash2 size={16} color={colors.coral.dark} />
                <Text className="font-body text-small text-coral-dark ml-1.5">
                  Xoá danh sách
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
