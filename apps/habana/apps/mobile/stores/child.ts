import { create } from "zustand";

export type { Child } from "@/lib/database.types";

interface ChildState {
  activeChildId: string | null;
  setActiveChild: (id: string) => void;
}

export const useChildStore = create<ChildState>((set) => ({
  activeChildId: null,
  setActiveChild: (id) => set({ activeChildId: id }),
}));
