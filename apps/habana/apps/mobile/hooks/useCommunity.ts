import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { communityService } from "@/services/community";
import { queryKeys } from "@/lib/queryKeys";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth";
import { useState } from "react";
import type { Question, VoteValue } from "@/lib/database.types";

interface UseQuestionsOptions {
  tag?: string;
  search?: string;
  ageMonths?: number;
  bookmarksOnly?: boolean;
}

export function useCommunity(options?: UseQuestionsOptions) {
  const userId = useAuthStore((s) => s.session?.user.id);

  const query = useQuery({
    queryKey: queryKeys.community.questions(options as Record<string, unknown>),
    queryFn: async () => {
      if (options?.bookmarksOnly && userId) {
        const { data: bookmarkData } = await supabase
          .from("bookmarks")
          .select("question_id")
          .eq("user_id", userId);

        if (!bookmarkData || bookmarkData.length === 0) return [];

        const ids = bookmarkData.map((b) => b.question_id);
        const { data, error } = await supabase
          .from("questions")
          .select("*, profiles:author_id(id, display_name, avatar_url)")
          .in("id", ids)
          .order("created_at", { ascending: false });
        if (error) throw error;
        return data as Question[];
      }

      const { data } = await communityService.getQuestions(0, 30);
      let results = data;

      if (options?.search) {
        const s = options.search.toLowerCase();
        results = results.filter(
          (q) =>
            q.title.toLowerCase().includes(s) ||
            q.body.toLowerCase().includes(s)
        );
      }
      return results;
    },
  });

  return {
    questions: query.data ?? [],
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export function useQuestionDetail(questionId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();
  const [myVotes, setMyVotes] = useState<Record<string, VoteValue>>({});

  const query = useQuery({
    queryKey: queryKeys.community.detail(questionId!),
    queryFn: async () => {
      const detail = await communityService.getDetail(questionId!);

      // Load bookmark status and votes
      if (userId) {
        const [bookmarkRes, votesRes] = await Promise.all([
          supabase
            .from("bookmarks")
            .select("id")
            .eq("user_id", userId)
            .eq("question_id", questionId!)
            .maybeSingle(),
          detail.answers && detail.answers.length > 0
            ? supabase
                .from("votes")
                .select("answer_id, value")
                .eq("user_id", userId)
                .in("answer_id", detail.answers.map((a: any) => a.id))
            : Promise.resolve({ data: [] }),
        ]);

        const voteMap: Record<string, VoteValue> = {};
        for (const v of votesRes.data ?? []) {
          voteMap[v.answer_id] = v.value as VoteValue;
        }
        setMyVotes(voteMap);

        return {
          question: detail,
          answers: detail.answers ?? [],
          isBookmarked: !!bookmarkRes.data,
        };
      }

      return {
        question: detail,
        answers: detail.answers ?? [],
        isBookmarked: false,
      };
    },
    enabled: !!questionId,
  });

  const answerMutation = useMutation({
    mutationFn: (body: string) =>
      communityService.answer(questionId!, userId!, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.community.detail(questionId!) });
    },
  });

  const addAnswer = async (body: string) => {
    try {
      const data = await answerMutation.mutateAsync(body);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const vote = async (answerId: string, value: VoteValue) => {
    if (!userId) return { error: "Not logged in" };
    try {
      await communityService.vote(answerId, userId, value as 1 | -1);
      setMyVotes((prev) => ({ ...prev, [answerId]: value }));
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const toggleBookmark = async () => {
    if (!questionId || !userId) return { error: "Not logged in" };
    try {
      if (query.data?.isBookmarked) {
        await communityService.removeBookmark(questionId, userId);
      } else {
        await communityService.bookmark(questionId, userId);
      }
      qc.invalidateQueries({ queryKey: queryKeys.community.detail(questionId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deleteAnswer = async (answerId: string) => {
    try {
      const { error } = await supabase.from("answers").delete().eq("id", answerId);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: queryKeys.community.detail(questionId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    question: query.data?.question ?? null,
    answers: query.data?.answers ?? [],
    isBookmarked: query.data?.isBookmarked ?? false,
    myVotes,
    isLoading: query.isLoading,
    addAnswer,
    vote,
    toggleBookmark,
    deleteAnswer,
    refetch: query.refetch,
  };
}

export function useAskQuestion() {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (params: { title: string; body: string; tags?: string[]; childAgeMonths?: number }) =>
      communityService.ask({
        author_id: userId!,
        title: params.title,
        body: params.body,
        tags: params.tags,
        child_age_months: params.childAgeMonths,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["community", "questions"] });
    },
  });

  const askQuestion = async (params: { title: string; body: string; tags?: string[]; childAgeMonths?: number }) => {
    try {
      const data = await mutation.mutateAsync(params);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const deleteQuestion = async (id: string) => {
    try {
      const { error } = await supabase.from("questions").delete().eq("id", id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["community", "questions"] });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return { askQuestion, deleteQuestion, isSubmitting: mutation.isPending };
}
