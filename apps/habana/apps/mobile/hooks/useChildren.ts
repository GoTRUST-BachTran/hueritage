import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { childrenService, type CreateChildInput } from "@/services/children";
import { queryKeys } from "@/lib/queryKeys";
import { useChildStore } from "@/stores/child";
import { useFamily } from "./useFamily";
import type { Child } from "@/lib/database.types";

export function useChildren() {
  const { family } = useFamily();
  const { activeChildId, setActiveChild } = useChildStore();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.children.all(family?.id ?? ""),
    queryFn: () => childrenService.getByFamily(family!.id),
    enabled: !!family?.id,
  });

  const children = query.data ?? [];
  const activeChild = children.find((c) => c.id === activeChildId) ?? children[0] ?? undefined;

  // Auto-select first child if none selected
  useEffect(() => {
    if (!activeChildId && children.length > 0) {
      setActiveChild(children[0].id);
    }
  }, [children, activeChildId, setActiveChild]);

  const addChildMutation = useMutation({
    mutationFn: (child: CreateChildInput) => childrenService.create(child),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.children.all(family?.id ?? "") });
      setActiveChild(data.id);
    },
  });

  const addChild = async (child: CreateChildInput) => {
    try {
      const data = await addChildMutation.mutateAsync(child);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const updateChild = async (childId: string, updates: Partial<Child>) => {
    try {
      await childrenService.update(childId, updates);
      qc.invalidateQueries({ queryKey: queryKeys.children.all(family?.id ?? "") });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const deleteChild = async (childId: string) => {
    try {
      await childrenService.remove(childId);
      qc.invalidateQueries({ queryKey: queryKeys.children.all(family?.id ?? "") });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return {
    children,
    activeChild,
    activeChildId,
    isLoading: query.isLoading,
    setActiveChild,
    addChild,
    updateChild,
    deleteChild,
    refetch: query.refetch,
  };
}
