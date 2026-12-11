"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import type { NotificationState } from "@/types/pdv";

interface PaymentNotificationProps {
  notification: NotificationState | null;
  onDismiss: () => void;
  isDarkMode: boolean;
}

export function PaymentNotification({
  notification,
  onDismiss,
  isDarkMode,
}: PaymentNotificationProps) {
  if (!notification) return null;

  const message = notification.message.toLowerCase();
  const isSuccess =
    notification.type === "success" ||
    message.includes("troco") ||
    message.includes("quitada");
  const isWarning =
    notification.type === "warning" ||
    message.includes("falta") ||
    message.includes("inválido");

  const styles = isSuccess
    ? isDarkMode
      ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20"
      : "bg-emerald-50 text-emerald-800 ring-emerald-200"
    : isWarning
      ? isDarkMode
        ? "bg-amber-500/10 text-amber-300 ring-amber-500/20"
        : "bg-amber-50 text-amber-800 ring-amber-200"
      : isDarkMode
        ? "bg-indigo-500/10 text-indigo-300 ring-indigo-500/20"
        : "bg-indigo-50 text-indigo-800 ring-indigo-200";

  const Icon = isSuccess ? CheckCircle2 : isWarning ? AlertCircle : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm ring-1 ${styles}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="flex-1">{notification.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fechar notificação"
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
          isDarkMode ? "hover:bg-white/10" : "hover:bg-black/5"
        }`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
