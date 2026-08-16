import { create } from "zustand";

interface UIState {
  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  reduceMotion: false,
  setReduceMotion: (reduceMotion) => set({ reduceMotion }),
}));
