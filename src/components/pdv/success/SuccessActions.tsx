"use client";

import { ArrowRight, Printer } from "lucide-react";
import { Kbd } from "@/components/pdv/payment/Kbd";
import type { SuccessAction } from "@/types/pdv/receipt";

interface SuccessActionsProps {
  selectedAction: SuccessAction;
  onSelect: (action: SuccessAction) => void;
  onPrint: () => void;
  onNewSale: () => void;
  isDarkMode: boolean;
}

/** Rodapé com Imprimir / Nova venda + dica de atalhos */
export function SuccessActions({
  selectedAction,
  onSelect,
  onPrint,
  onNewSale,
  isDarkMode: dark,
}: SuccessActionsProps) {
  const isPrint = selectedAction === "print";

  return (
    <div
      className={`border-t px-6 py-4 ${
        dark
          ? "border-white/5 bg-white/[0.02]"
          : "border-slate-100 bg-slate-50/60"
      }`}
    >
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onPrint}
          onMouseEnter={() => onSelect("print")}
          aria-pressed={isPrint}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-medium outline-none ring-1 transition ${
            isPrint
              ? dark
                ? "bg-white/10 text-white ring-2 ring-indigo-400"
                : "bg-white text-slate-900 ring-2 ring-indigo-500"
              : dark
                ? "text-slate-300 ring-white/10 hover:bg-white/5"
                : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Printer className="h-4 w-4" />
          Imprimir
          <Kbd isDarkMode={dark}>P</Kbd>
        </button>

        <button
          type="button"
          onClick={onNewSale}
          onMouseEnter={() => onSelect("newSale")}
          aria-pressed={!isPrint}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 outline-none transition hover:bg-emerald-500 active:scale-[0.98] ${
            !isPrint
              ? `ring-2 ring-emerald-400 ring-offset-2 ${dark ? "ring-offset-[#12121c]" : "ring-offset-white"}`
              : "opacity-80"
          }`}
        >
          Nova venda
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <p
        className={`mt-3 flex items-center justify-center gap-1.5 text-[11px] ${
          dark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        <Kbd isDarkMode={dark}>←</Kbd>
        <Kbd isDarkMode={dark}>→</Kbd>
        escolher
        <span className="mx-1 opacity-40">•</span>
        <Kbd isDarkMode={dark}>Enter</Kbd>
        confirmar
      </p>
    </div>
  );
}
