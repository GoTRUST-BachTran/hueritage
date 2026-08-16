import { supabase } from "@/lib/supabase";
import type { ShoppingList, ShoppingItem } from "@/lib/database.types";

export const shoppingListService = {
  async getAll(familyId: string) {
    const { data, error } = await supabase
      .from("shopping_lists")
      .select("*")
      .eq("family_id", familyId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data as ShoppingList[];
  },

  async create(familyId: string, title?: string, items?: ShoppingItem[]) {
    const { data, error } = await supabase
      .from("shopping_lists")
      .insert({ family_id: familyId, title: title ?? null, items: items ?? [] })
      .select()
      .single();
    if (error) throw error;
    return data as ShoppingList;
  },

  async updateItems(id: string, items: ShoppingItem[]) {
    const { data, error } = await supabase
      .from("shopping_lists")
      .update({ items })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as ShoppingList;
  },

  async remove(id: string) {
    const { error } = await supabase.from("shopping_lists").delete().eq("id", id);
    if (error) throw error;
  },
};
