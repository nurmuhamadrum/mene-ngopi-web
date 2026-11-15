"use client";

import React, { useEffect, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
  duration: number;
  isExiting?: boolean;
}

export const toast = {
  success: (message: string, title: string = "Berhasil", duration: number = 3800) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("mene_toast", {
          detail: { type: "success", message, title, duration },
        })
      );
    }
  },
  error: (message: string, title: string = "Gagal", duration: number = 4200) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("mene_toast", {
          detail: { type: "error", message, title, duration },
        })
      );
    }
  },
  info: (message: string, title?: string, duration: number = 3800) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("mene_toast", {
          detail: { type: "info", message, title, duration },
        })
      );
    }
  },
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 250);
  }, []);

  useEffect(() => {
    const handleToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{
        type?: ToastType;
        message: string;
        title?: string;
        duration?: number;
      }>;
      if (!customEvent.detail || !customEvent.detail.message) return;

      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const duration = customEvent.detail.duration || 3800;
      const newToast: ToastItem = {
        id,
        type: customEvent.detail.type || "success",
        message: customEvent.detail.message,
        title: customEvent.detail.title,
        duration,
        isExiting: false,
      };

      setToasts((prev) => [...prev, newToast]);

      setTimeout(() => {
        dismissToast(id);
      }, duration);
    };

    window.addEventListener("mene_toast", handleToastEvent);
    return () => {
      window.removeEventListener("mene_toast", handleToastEvent);
    };
  }, [dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-5 right-4 sm:right-6 z-[100] flex flex-col gap-3 max-w-[92vw] sm:max-w-md w-full pointer-events-none"
    >
      {toasts.map((t) => {
        const isSuccess = t.type === "success";
        const isError = t.type === "error";

        return (
          <div
            key={t.id}
            role="alert"
            className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 p-4 rounded-2xl shadow-2xl border backdrop-blur-md transition-all duration-300 ${
              t.isExiting ? "animate-toast-out" : "animate-toast-in"
            } ${
              isSuccess
                ? "bg-emerald-600 text-white border-emerald-400/80 shadow-emerald-950/30"
                : isError
                ? "bg-red-600 text-white border-red-400/80 shadow-red-950/30"
                : "bg-zinc-900 text-white border-zinc-700 shadow-zinc-950/40"
            }`}
          >
            {/* Animated Icon Badge */}
            <div className="p-1.5 rounded-xl bg-white/20 shrink-0 mt-0.5 animate-in zoom-in-75 duration-300">
              {isSuccess ? (
                <CheckCircle2 className="w-5 h-5 text-white" />
              ) : isError ? (
                <AlertCircle className="w-5 h-5 text-white" />
              ) : (
                <Info className="w-5 h-5 text-white" />
              )}
            </div>

            <div className="flex-1 min-w-0 pr-1">
              {t.title && (
                <h4 className="text-xs font-black uppercase tracking-wider mb-0.5 text-white">
                  {t.title}
                </h4>
              )}
              <p className="text-xs font-medium leading-relaxed text-white/95">
                {t.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/15 transition-colors shrink-0 active:scale-90"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Glowing countdown timer progress bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20 overflow-hidden">
              <div
                className="h-full bg-white/45"
                style={{
                  animation: `toast-progress ${t.duration}ms linear forwards`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ToastContainer;
