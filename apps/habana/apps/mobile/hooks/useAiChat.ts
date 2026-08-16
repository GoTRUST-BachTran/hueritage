import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { aiChatService } from "@/services/aiChat";
import { queryKeys } from "@/lib/queryKeys";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth";
import { useState } from "react";
import type { AiChatSession, AiChatMessage } from "@/lib/database.types";

// Local fallback responses until AI backend is ready
function getLocalResponse(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("sốt") || q.includes("nhiệt độ"))
    return "Nếu bé sốt trên 38.5°C, bạn có thể cho bé uống thuốc hạ sốt theo cân nặng và lau mát. Nếu sốt trên 39°C hoặc kéo dài hơn 3 ngày, nên đưa bé đi khám bác sĩ.\n\n⚠️ Đây là gợi ý chung, không thay thế tư vấn y khoa. Luôn tham khảo ý kiến bác sĩ.";
  if (q.includes("ăn dặm") || q.includes("weaning"))
    return "Bé nên bắt đầu ăn dặm từ 6 tháng tuổi. Có 3 phương pháp phổ biến:\n\n1. **Truyền thống**: Bắt đầu bằng cháo loãng, tăng dần độ thô\n2. **BLW (Baby-Led Weaning)**: Cho bé tự bốc ăn thức ăn cắt phù hợp\n3. **Kiểu Nhật**: Ăn dặm kiểu Nhật với 10 lần cháo trước khi thêm đạm\n\n⚠️ Tham khảo ý kiến bác sĩ để chọn phương pháp phù hợp cho bé.";
  if (q.includes("ngủ") || q.includes("sleep"))
    return "Giấc ngủ trẻ nhỏ:\n• 0-3 tháng: 14-17 giờ/ngày\n• 4-11 tháng: 12-15 giờ/ngày\n• 1-2 tuổi: 11-14 giờ/ngày\n• 2-3 tuổi: 10-13 giờ/ngày\n\nMẹo: Tạo routine trước giờ ngủ (tắm → đọc sách → ru), phòng tối và yên tĩnh.";
  if (q.includes("tiêm") || q.includes("vaccine"))
    return "Lịch tiêm chủng BYT Việt Nam bao gồm mũi tiêm miễn phí (chương trình TCMR) và dịch vụ. Các mũi quan trọng:\n• Sơ sinh: BCG, Viêm gan B mũi 0\n• 2-3-4 tháng: 5 trong 1, Rota, Phế cầu\n• 9 tháng: Sởi mũi 1\n\nHãy kiểm tra tab Tiêm chủng để xem lịch cụ thể cho bé.";
  return "Cảm ơn bạn đã hỏi! Tính năng AI Chat đang được phát triển. Hiện tại tôi có thể trả lời các câu hỏi cơ bản về:\n\n• Sốt và triệu chứng\n• Ăn dặm\n• Giấc ngủ\n• Tiêm chủng\n\n⚠️ Mọi thông tin chỉ mang tính tham khảo, không thay thế tư vấn y khoa.";
}

export function useAiChat(childId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();
  const [activeSession, setActiveSession] = useState<AiChatSession | null>(null);
  const [isSending, setIsSending] = useState(false);

  const sessionsQuery = useQuery({
    queryKey: queryKeys.aiChat.sessions(userId!),
    queryFn: () => aiChatService.getSessions(userId!),
    enabled: !!userId,
  });

  const messagesQuery = useQuery({
    queryKey: queryKeys.aiChat.messages(activeSession?.id ?? ""),
    queryFn: () => aiChatService.getMessages(activeSession!.id),
    enabled: !!activeSession?.id,
  });

  const sessions = sessionsQuery.data ?? [];
  const messages = messagesQuery.data ?? [];

  const loadSession = async (sessionId: string) => {
    const session = sessions.find((s) => s.id === sessionId);
    if (session) setActiveSession(session);
    // Messages will auto-load via messagesQuery when activeSession changes
  };

  const createSession = async (title?: string) => {
    if (!userId) return { error: "Not logged in" };
    try {
      const data = await aiChatService.createSession(userId, childId ?? undefined);
      setActiveSession(data);
      qc.invalidateQueries({ queryKey: queryKeys.aiChat.sessions(userId) });
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const sendMessage = async (content: string) => {
    if (!activeSession || !userId) return { error: "No active session" };

    setIsSending(true);
    try {
      // Save user message
      const userMsg = await aiChatService.sendMessage(activeSession.id, content);

      // AI response (local fallback)
      const aiContent = getLocalResponse(content);
      const { data: aiMsg, error: aiErr } = await supabase
        .from("ai_chat_messages")
        .insert({ session_id: activeSession.id, role: "assistant", content: aiContent })
        .select()
        .single();

      // Update session title from first message
      const updateData = messages.length === 0
        ? { title: content.slice(0, 50), updated_at: new Date().toISOString() }
        : { updated_at: new Date().toISOString() };
      await supabase.from("ai_chat_sessions").update(updateData).eq("id", activeSession.id);

      qc.invalidateQueries({ queryKey: queryKeys.aiChat.messages(activeSession.id) });
      qc.invalidateQueries({ queryKey: queryKeys.aiChat.sessions(userId) });

      setIsSending(false);
      return { data: aiMsg, error: null };
    } catch (error) {
      setIsSending(false);
      return { data: null, error };
    }
  };

  const deleteSession = async (id: string) => {
    try {
      const { error } = await supabase.from("ai_chat_sessions").delete().eq("id", id);
      if (error) throw error;
      if (activeSession?.id === id) {
        setActiveSession(null);
      }
      qc.invalidateQueries({ queryKey: queryKeys.aiChat.sessions(userId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    sessions,
    activeSession,
    messages,
    isLoading: sessionsQuery.isLoading,
    isSending,
    loadSession,
    createSession,
    sendMessage,
    deleteSession,
    setActiveSession,
    refetchSessions: sessionsQuery.refetch,
  };
}
