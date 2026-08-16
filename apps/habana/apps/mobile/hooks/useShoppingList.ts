import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { shoppingListService } from "@/services/shoppingList";
import { queryKeys } from "@/lib/queryKeys";
import { useFamily } from "@/hooks/useFamily";
import { useState } from "react";
import type { ShoppingList, ShoppingItem } from "@/lib/database.types";

export function useShoppingList() {
  const { family } = useFamily();
  const qc = useQueryClient();
  const [activeList, setActiveList] = useState<ShoppingList | null>(null);

  const query = useQuery({
    queryKey: queryKeys.shoppingList(family?.id ?? ""),
    queryFn: () => shoppingListService.getAll(family!.id),
    enabled: !!family?.id,
  });

  const lists = query.data ?? [];

  // Auto-select latest list if no active
  if (!activeList && lists.length > 0) {
    setActiveList(lists[0]);
  }

  const createMutation = useMutation({
    mutationFn: (title: string) => shoppingListService.create(family!.id, title),
    onSuccess: (data) => {
      setActiveList(data);
      qc.invalidateQueries({ queryKey: queryKeys.shoppingList(family!.id) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => shoppingListService.remove(id),
    onSuccess: (_, id) => {
      if (activeList?.id === id) setActiveList(null);
      qc.invalidateQueries({ queryKey: queryKeys.shoppingList(family!.id) });
    },
  });

  const createList = async (title: string) => {
    try {
      const data = await createMutation.mutateAsync(title);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const addItem = async (item: Omit<ShoppingItem, "checked">) => {
    if (!activeList) return { error: "No active list" };
    try {
      const newItem: ShoppingItem = { ...item, checked: false };
      const updatedItems = [...(activeList.items ?? []), newItem];
      const data = await shoppingListService.updateItems(activeList.id, updatedItems);
      setActiveList(data);
      qc.invalidateQueries({ queryKey: queryKeys.shoppingList(family!.id) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const toggleItem = async (index: number) => {
    if (!activeList?.items) return { error: "No items" };
    try {
      const updatedItems = activeList.items.map((item, i) =>
        i === index ? { ...item, checked: !item.checked } : item
      );
      const data = await shoppingListService.updateItems(activeList.id, updatedItems);
      setActiveList(data);
      qc.invalidateQueries({ queryKey: queryKeys.shoppingList(family!.id) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const removeItem = async (index: number) => {
    if (!activeList?.items) return { error: "No items" };
    try {
      const updatedItems = activeList.items.filter((_, i) => i !== index);
      const data = await shoppingListService.updateItems(activeList.id, updatedItems);
      setActiveList(data);
      qc.invalidateQueries({ queryKey: queryKeys.shoppingList(family!.id) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deleteList = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const clearChecked = async () => {
    if (!activeList?.items) return { error: "No items" };
    try {
      const updatedItems = activeList.items.filter((item) => !item.checked);
      const data = await shoppingListService.updateItems(activeList.id, updatedItems);
      setActiveList(data);
      qc.invalidateQueries({ queryKey: queryKeys.shoppingList(family!.id) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const totalItems = activeList?.items?.length ?? 0;
  const checkedItems = activeList?.items?.filter((i) => i.checked).length ?? 0;

  return {
    lists,
    activeList,
    isLoading: query.isLoading,
    totalItems,
    checkedItems,
    createList,
    addItem,
    toggleItem,
    removeItem,
    deleteList,
    clearChecked,
    setActiveList,
    refetch: query.refetch,
  };
}
