"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyReceiptIdProps {
  receiptId: string;
  isDarkMode: boolean;
}

/** Número do cupom que copia ao clicar */
export function CopyReceiptId({ receiptId, isDarkMode }: CopyReceiptIdProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receiptId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* sem permissão para a área de transferência */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copiar ID do cupom"
      className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold transition ${
        isDarkMode ? "hover:bg-white/10" : "hover:bg-slate-200/70"
      }`}
    >
      #{receiptId}
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" />
      ) : (
        <Copy
          className={`h-3.5 w-3.5 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}
        />
      )}
    </button>
  );
}
