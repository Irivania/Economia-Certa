"use client";

import { brl } from "@/lib/pdv/receipt/receiptUtils";

interface ChangeHighlightProps {
  changeAmount: number;
  isDarkMode: boolean;
}

/** Troco a devolver em destaque (só aparece se houver troco) */
export function ChangeHighlight({
  changeAmount,
  isDarkMode,
}: ChangeHighlightProps) {
  if (changeAmount <= 0) return null;

  return (
    <div
      className={`rounded-2xl p-4 text-center ring-1 ${
        isDarkMode
          ? "bg-emerald-500/10 ring-emerald-500/20"
          : "bg-emerald-50 ring-emerald-200/70"
      }`}
    >
      <p
        className={`text-xs font-medium ${isDarkMode ? "text-emerald-300/80" : "text-emerald-700/80"}`}
      >
        Troco a devolver
      </p>
      <p
        className={`mt-0.5 text-3xl font-semibold tracking-tight tabular-nums ${
          isDarkMode ? "text-emerald-300" : "text-emerald-600"
        }`}
      >
        {brl(changeAmount)}
      </p>
    </div>
  );
}
