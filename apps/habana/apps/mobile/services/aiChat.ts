import { supabase } from "@/lib/supabase";
import type { AiChatSession, AiChatMessage } from "@/lib/database.types";

export const aiChatService = {
  async getSessions(userId: string) {
    const { data, error } = await supabase
      .from("ai_chat_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return data as AiChatSession[];
  },

  async getMessages(sessionId: string) {
    const { data, error } = await supabase
      .from("ai_chat_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data as AiChatMessage[];
  },

  async createSession(userId: string, childId?: string) {
    const { data, error } = await supabase
      .from("ai_chat_sessions")
      .insert({ user_id: userId, child_id: childId ?? null })
      .select()
      .single();
    if (error) throw error;
    return data as AiChatSession;
  },

  async sendMessage(sessionId: string, content: string) {
    const { data, error } = await supabase
      .from("ai_chat_messages")
      .insert({ session_id: sessionId, role: "user", content })
      .select()
      .single();
    if (error) throw error;
    return data as AiChatMessage;
  },
};
