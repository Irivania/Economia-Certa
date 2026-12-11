"use client";

import React from "react";
import {
  Check,
  X,
  Banknote,
  QrCode,
  CreditCard,
  Handshake,
  Wallet,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import { PDV_PAYMENT_TEXTS } from "@/constants/pdvPaymentConstants";
import { formatCurrency, formatMethodName } from "@/utils/pdvPaymentUtils";
import type { PaymentSplit } from "@/types/pdv";
import { Kbd } from "./Kbd";

function getMethodIcon(name: string): LucideIcon {
  const l = name.toLowerCase();
  if (l.includes("dinheiro")) return Banknote;
  if (l.includes("pix")) return QrCode;
  if (
    l.includes("crédito") ||
    l.includes("credito") ||
    l.includes("débito") ||
    l.includes("debito")
  )
    return CreditCard;
  if (l.includes("convênio") || l.includes("convenio")) return Handshake;
  return Wallet;
}

interface PaymentSplitsListProps {
  splits: PaymentSplit[];
  onRemoveSplit: (id: string) => void;
  isDarkMode?: boolean;
}

/** Lista das formas de pagamento já adicionadas. */
export function PaymentSplitsList({
  splits,
  onRemoveSplit,
  isDarkMode,
}: PaymentSplitsListProps) {
  const dark = isDarkMode ?? false;
  const muted = dark ? "text-slate-400" : "text-slate-500";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex items-center justify-between">
        <h4
          className={`text-sm font-semibold ${dark ? "text-white" : "text-slate-900"}`}
        >
          {PDV_PAYMENT_TEXTS.addedSplitsHeader(splits.length)}
        </h4>
        {splits.length > 0 && (
          <span className={`flex items-center gap-1 text-[11px] ${muted}`}>
            <Kbd isDarkMode={dark}>Del</Kbd> remove última
          </span>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {splits.length === 0 ? (
          <div
            className={`flex h-full min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed text-center ${
              dark ? "border-white/10" : "border-slate-300"
            }`}
          >
            <Receipt className={`h-5 w-5 ${muted}`} strokeWidth={1.75} />
            <p className={`text-xs ${muted}`}>
              {PDV_PAYMENT_TEXTS.emptySplitsText}
            </p>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {splits.map((s) => {
              const name = formatMethodName(s.method);
              const Icon = getMethodIcon(name);
              return (
                <li
                  key={s.id}
                  className={`group flex items-center gap-3 rounded-xl p-2.5 ring-1 ${
                    dark ? "bg-white/5 ring-white/5" : "bg-white ring-slate-200"
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                      dark
                        ? "bg-indigo-500/15 text-indigo-300"
                        : "bg-indigo-50 text-indigo-600"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span
                    className={`flex-1 text-sm font-medium ${dark ? "text-slate-100" : "text-slate-800"}`}
                  >
                    {name}
                  </span>
                  <span
                    className={`text-sm font-semibold tabular-nums ${dark ? "text-white" : "text-slate-900"}`}
                  >
                    {formatCurrency(s.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveSplit(s.id)}
                    aria-label={PDV_PAYMENT_TEXTS.ariaRemoveSplit(name)}
                    className={`grid h-7 w-7 place-items-center rounded-full transition ${
                      dark
                        ? "text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                        : "text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

interface PaymentFooterProps {
  onClose: () => void;
  onFinish: () => void;
  totalPaid: number;
  totalCart: number;
  remainingAmount: number;
  changeAmount: number;
  isDarkMode?: boolean;
}

/** Rodapé fixo: status do pagamento + Cancelar + Concluir (F10). */
export function PaymentFooter({
  onClose,
  onFinish,
  totalPaid,
  totalCart,
  remainingAmount,
  changeAmount,
  isDarkMode,
}: PaymentFooterProps) {
  const dark = isDarkMode ?? false;
  const canFinish = totalPaid >= totalCart && totalCart > 0;

  return (
    <div
      className={`flex flex-col-reverse items-stretch gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
        dark
          ? "border-white/5 bg-white/[0.02]"
          : "border-slate-100 bg-slate-50/60"
      }`}
    >
      <p
        className={`text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}
        aria-live="polite"
      >
        {canFinish ? (
          changeAmount > 0 ? (
            <>
              Devolver troco de{" "}
              <strong
                className={dark ? "text-emerald-300" : "text-emerald-600"}
              >
                {formatCurrency(changeAmount)}
              </strong>
            </>
          ) : (
            <span className={dark ? "text-emerald-300" : "text-emerald-600"}>
              Pagamento completo
            </span>
          )
        ) : (
          <>
            Faltam{" "}
            <strong className={dark ? "text-amber-300" : "text-amber-600"}>
              {formatCurrency(Math.max(0, remainingAmount))}
            </strong>
          </>
        )}
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className={`h-11 rounded-xl px-4 text-sm font-medium transition ${
            dark
              ? "text-slate-300 hover:bg-white/10"
              : "text-slate-600 hover:bg-slate-200/70"
          }`}
        >
          {PDV_PAYMENT_TEXTS.cancelButton}
        </button>
        <button
          type="button"
          disabled={!canFinish}
          onClick={onFinish}
          aria-keyshortcuts="F10 Enter"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-400/40 disabled:text-white/80 disabled:shadow-none sm:flex-none"
        >
          <Check className="h-4 w-4" />
          Concluir e imprimir
          <Kbd tone="inverted">F10</Kbd>
        </button>
      </div>
    </div>
  );
}
