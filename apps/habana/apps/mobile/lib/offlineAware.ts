import { supabase } from "@/lib/supabase";
import { useOfflineQueue, type QueuedOperation } from "@/stores/offlineQueue";

type TableName = string;

/**
 * Attempt a Supabase insert. If it fails (network error), queue for later sync.
 * Returns { data, error, queued } — queued=true means saved offline.
 */
export async function offlineInsert<T extends Record<string, unknown>>(
  table: TableName,
  data: T
): Promise<{ data: T | null; error: any; queued: boolean }> {
  try {
    const { data: result, error } = await supabase
      .from(table)
      .insert(data as any)
      .select()
      .single();

    if (error) {
      // Check if network error (not a Supabase validation error)
      if (isNetworkError(error)) {
        useOfflineQueue.getState().enqueue({ table, type: "insert", data });
        return { data: data as T, error: null, queued: true };
      }
      return { data: null, error, queued: false };
    }

    return { data: result as T, error: null, queued: false };
  } catch (err) {
    // Network failure
    useOfflineQueue.getState().enqueue({ table, type: "insert", data });
    return { data: data as T, error: null, queued: true };
  }
}

/**
 * Attempt a Supabase upsert. If network fails, queue for later.
 */
export async function offlineUpsert<T extends Record<string, unknown>>(
  table: TableName,
  data: T,
  onConflict?: string
): Promise<{ data: T | null; error: any; queued: boolean }> {
  try {
    const { data: result, error } = await supabase
      .from(table)
      .upsert(data as any, onConflict ? { onConflict } : undefined)
      .select()
      .single();

    if (error) {
      if (isNetworkError(error)) {
        useOfflineQueue.getState().enqueue({ table, type: "upsert", data, onConflict });
        return { data: data as T, error: null, queued: true };
      }
      return { data: null, error, queued: false };
    }

    return { data: result as T, error: null, queued: false };
  } catch (err) {
    useOfflineQueue.getState().enqueue({ table, type: "upsert", data, onConflict });
    return { data: data as T, error: null, queued: true };
  }
}

/**
 * Attempt a Supabase update. If network fails, queue for later.
 */
export async function offlineUpdate(
  table: TableName,
  data: Record<string, unknown>,
  match: Record<string, unknown>
): Promise<{ error: any; queued: boolean }> {
  try {
    let query = supabase.from(table).update(data as any);
    for (const [key, val] of Object.entries(match)) {
      query = query.eq(key, val as any);
    }
    const { error } = await query;

    if (error && isNetworkError(error)) {
      useOfflineQueue.getState().enqueue({ table, type: "update", data, match });
      return { error: null, queued: true };
    }

    return { error, queued: false };
  } catch {
    useOfflineQueue.getState().enqueue({ table, type: "update", data, match });
    return { error: null, queued: true };
  }
}

/**
 * Attempt a Supabase delete. If network fails, queue for later.
 */
export async function offlineDelete(
  table: TableName,
  match: Record<string, unknown>
): Promise<{ error: any; queued: boolean }> {
  try {
    let query = supabase.from(table).delete();
    for (const [key, val] of Object.entries(match)) {
      query = query.eq(key, val as any);
    }
    const { error } = await query;

    if (error && isNetworkError(error)) {
      useOfflineQueue.getState().enqueue({ table, type: "delete", data: {}, match });
      return { error: null, queued: true };
    }

    return { error, queued: false };
  } catch {
    useOfflineQueue.getState().enqueue({ table, type: "delete", data: {}, match });
    return { error: null, queued: true };
  }
}

/** Check if an error is a network/connectivity issue vs a Supabase validation error */
function isNetworkError(error: any): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    msg.includes("network") ||
    msg.includes("fetch") ||
    msg.includes("timeout") ||
    msg.includes("abort") ||
    msg.includes("econnrefused") ||
    msg.includes("failed to fetch") ||
    error.code === "PGRST301" || // connection error
    error.code === "NETWORK_ERROR"
  );
}
