import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import { queryClient } from "@/lib/queryClient";

// Tables whose changes affect the daily summary
const SUMMARY_TABLES = ["feeding_logs", "sleep_logs", "diaper_logs", "supplement_logs"];

export interface QueuedOperation {
  id: string;
  table: string;
  type: "insert" | "update" | "delete" | "upsert";
  data: Record<string, unknown>;
  /** For update/delete: filter conditions */
  match?: Record<string, unknown>;
  /** For upsert: onConflict column(s) */
  onConflict?: string;
  createdAt: string;
  retries: number;
}

interface OfflineQueueState {
  queue: QueuedOperation[];
  isSyncing: boolean;
  lastSyncAt: string | null;
  lastError: string | null;

  enqueue: (op: Omit<QueuedOperation, "id" | "createdAt" | "retries">) => void;
  dequeue: (id: string) => void;
  clearQueue: () => void;
  processQueue: () => Promise<void>;
}

const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const useOfflineQueue = create<OfflineQueueState>()(
  persist(
    (set, get) => ({
      queue: [],
      isSyncing: false,
      lastSyncAt: null,
      lastError: null,

      enqueue: (op) => {
        const operation: QueuedOperation = {
          ...op,
          id: generateId(),
          createdAt: new Date().toISOString(),
          retries: 0,
        };
        set((s) => ({ queue: [...s.queue, operation] }));
      },

      dequeue: (id) => {
        set((s) => ({ queue: s.queue.filter((op) => op.id !== id) }));
      },

      clearQueue: () => {
        set({ queue: [], lastError: null });
      },

      processQueue: async () => {
        const { queue, isSyncing } = get();
        if (isSyncing || queue.length === 0) return;

        set({ isSyncing: true, lastError: null });

        const failed: QueuedOperation[] = [];

        for (const op of queue) {
          try {
            let result: { error: any };

            switch (op.type) {
              case "insert":
                result = await supabase.from(op.table).insert(op.data);
                break;
              case "update":
                if (!op.match) throw new Error("Update requires match");
                // Build query with all match conditions
                {
                  let query = supabase.from(op.table).update(op.data);
                  for (const [key, val] of Object.entries(op.match)) {
                    query = query.eq(key, val as any);
                  }
                  result = await query;
                }
                break;
              case "delete":
                if (!op.match) throw new Error("Delete requires match");
                {
                  let query = supabase.from(op.table).delete();
                  for (const [key, val] of Object.entries(op.match)) {
                    query = query.eq(key, val as any);
                  }
                  result = await query;
                }
                break;
              case "upsert":
                result = await supabase
                  .from(op.table)
                  .upsert(op.data, op.onConflict ? { onConflict: op.onConflict } : undefined);
                break;
              default:
                continue;
            }

            if (result.error) {
              // Retry up to 3 times
              if (op.retries < 3) {
                failed.push({ ...op, retries: op.retries + 1 });
              }
            } else {
              // Sync succeeded → invalidate related query cache
              queryClient.invalidateQueries({ queryKey: [op.table] });
              if (SUMMARY_TABLES.includes(op.table)) {
                queryClient.invalidateQueries({ queryKey: ["summary"] });
              }
            }
          } catch {
            if (op.retries < 3) {
              failed.push({ ...op, retries: op.retries + 1 });
            }
          }
        }

        set({
          queue: failed,
          isSyncing: false,
          lastSyncAt: new Date().toISOString(),
          lastError:
            failed.length > 0
              ? `${failed.length} thao tác chưa đồng bộ được`
              : null,
        });
      },
    }),
    {
      name: "habana-offline-queue",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        queue: state.queue,
        lastSyncAt: state.lastSyncAt,
      }),
    }
  )
);
