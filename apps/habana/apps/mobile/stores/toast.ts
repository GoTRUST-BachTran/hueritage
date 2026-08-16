import { create } from "zustand";

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
  icon?: string;
  duration?: number;
}

interface ToastState {
  toasts: Toast[];
  show: (toast: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

let nextId = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (toast) => {
    const id = String(++nextId);
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, toast.duration ?? 2500);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  success: (message) =>
    set((s) => {
      const id = String(++nextId);
      const toast: Toast = { id, message, type: "success", icon: "✓" };
      setTimeout(() => set((ss) => ({ toasts: ss.toasts.filter((t) => t.id !== id) })), 2500);
      return { toasts: [...s.toasts, toast] };
    }),
  error: (message) =>
    set((s) => {
      const id = String(++nextId);
      const toast: Toast = { id, message, type: "error" };
      setTimeout(() => set((ss) => ({ toasts: ss.toasts.filter((t) => t.id !== id) })), 3000);
      return { toasts: [...s.toasts, toast] };
    }),
  info: (message) =>
    set((s) => {
      const id = String(++nextId);
      const toast: Toast = { id, message, type: "info" };
      setTimeout(() => set((ss) => ({ toasts: ss.toasts.filter((t) => t.id !== id) })), 2500);
      return { toasts: [...s.toasts, toast] };
    }),
}));
