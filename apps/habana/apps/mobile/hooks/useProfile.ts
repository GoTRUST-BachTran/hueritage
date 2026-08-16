import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { profileService } from "@/services/profile";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";
import type { Profile } from "@/lib/database.types";

export function useProfile() {
  const userId = useAuthStore((s) => s.session?.user.id);

  const query = useQuery({
    queryKey: queryKeys.profile(userId!),
    queryFn: () => profileService.get(userId!),
    enabled: !!userId,
  });

  const qc = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: (updates: Partial<Pick<Profile, "display_name" | "role_label" | "avatar_url">>) =>
      profileService.update(userId!, updates),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.profile(userId!) });
    },
  });

  const updateProfile = async (updates: Partial<Pick<Profile, "display_name" | "role_label" | "avatar_url">>) => {
    try {
      await updateMutation.mutateAsync(updates);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    updateProfile,
    refetch: query.refetch,
  };
}
