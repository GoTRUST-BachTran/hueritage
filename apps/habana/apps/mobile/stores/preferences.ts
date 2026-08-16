import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface PreferencesState {
  /** Routine module IDs the user wants to track */
  enabledRoutines: string[];
  setEnabledRoutines: (routines: string[]) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      enabledRoutines: [
        "feeding",
        "sleep",
        "diaper",
        "growth",
        "vaccine",
        "supplement",
        "milestone",
        "activity",
      ],
      setEnabledRoutines: (enabledRoutines) => set({ enabledRoutines }),
    }),
    {
      name: "habana-preferences",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
