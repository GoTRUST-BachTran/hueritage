import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { familyService } from "@/services/family";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";

export function useFamily() {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.family.all,
    queryFn: () => familyService.getMyFamilyWithMembers(userId!),
    enabled: !!userId,
  });

  const updateNameMutation = useMutation({
    mutationFn: (name: string) => familyService.updateName(query.data?.family.id!, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.family.all }),
  });

  const updateFamilyName = async (name: string) => {
    try {
      await updateNameMutation.mutateAsync(name);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const generateInviteCode = async () => {
    if (!query.data?.family) return { error: "No family", code: null };
    try {
      const code = await familyService.generateInviteCode(query.data.family.id);
      qc.invalidateQueries({ queryKey: queryKeys.family.all });
      return { error: null, code };
    } catch (error) {
      return { error, code: null };
    }
  };

  const joinFamily = async (inviteCode: string) => {
    if (!userId) return { error: "Not authenticated" };
    try {
      await familyService.join(inviteCode, userId);
      qc.invalidateQueries({ queryKey: queryKeys.family.all });
      return { error: null };
    } catch (error: unknown) {
      return { error: error instanceof Error ? error.message : error };
    }
  };

  const removeMember = async (memberId: string) => {
    try {
      await familyService.removeMember(memberId);
      qc.invalidateQueries({ queryKey: queryKeys.family.all });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    family: query.data?.family ?? null,
    members: query.data?.members ?? [],
    isLoading: query.isLoading,
    updateFamilyName,
    generateInviteCode,
    joinFamily,
    removeMember,
    refetch: query.refetch,
  };
}
