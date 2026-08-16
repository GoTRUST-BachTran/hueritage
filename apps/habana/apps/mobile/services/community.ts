import { supabase } from "@/lib/supabase";
import type { Question, Answer } from "@/lib/database.types";

export const communityService = {
  async getQuestions(page: number, limit = 20) {
    const from = page * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from("questions")
      .select("*, profiles!questions_author_id_fkey(id, display_name, avatar_url)", { count: "exact" })
      .eq("is_closed", false)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw error;
    return { data: (data ?? []) as Question[], total: count ?? 0, page };
  },

  async getDetail(questionId: string) {
    const { data, error } = await supabase
      .from("questions")
      .select("*, profiles!questions_author_id_fkey(id, display_name, avatar_url), answers(*, profiles!answers_author_id_fkey(id, display_name, avatar_url))")
      .eq("id", questionId)
      .single();
    if (error) throw error;
    return data as Question;
  },

  async ask(input: { author_id: string; title: string; body: string; tags?: string[]; child_age_months?: number }) {
    const { data, error } = await supabase.from("questions").insert(input).select().single();
    if (error) throw error;
    return data as Question;
  },

  async answer(questionId: string, authorId: string, body: string) {
    const { data, error } = await supabase
      .from("answers")
      .insert({ question_id: questionId, author_id: authorId, body, is_ai: false })
      .select()
      .single();
    if (error) throw error;
    return data as Answer;
  },

  async vote(answerId: string, userId: string, value: 1 | -1) {
    const { error } = await supabase
      .from("votes")
      .upsert({ answer_id: answerId, user_id: userId, value }, { onConflict: "user_id,answer_id" });
    if (error) throw error;
  },

  async bookmark(questionId: string, userId: string) {
    const { error } = await supabase
      .from("bookmarks")
      .upsert({ question_id: questionId, user_id: userId }, { onConflict: "user_id,question_id" });
    if (error) throw error;
  },

  async removeBookmark(questionId: string, userId: string) {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("question_id", questionId)
      .eq("user_id", userId);
    if (error) throw error;
  },
};
