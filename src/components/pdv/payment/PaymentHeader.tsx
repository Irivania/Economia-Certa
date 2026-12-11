"use client";

import React from "react";
import { X, Wallet } from "lucide-react";
import { PDV_PAYMENT_TEXTS } from "@/constants/pdvPaymentConstants";
import { formatCurrency } from "@/utils/pdvPaymentUtils";

interface PaymentHeaderProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

/** Barra superior do modal: título + fechar. */
export function PaymentHeader({ onClose, isDarkMode }: PaymentHeaderProps) {
  const dark = isDarkMode ?? false;

  return (
    <div
      className={`flex items-center justify-between gap-4 px-5 py-4 border-b ${
        dark ? "border-white/5" : "border-slate-100"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <h3
            id="modal-title"
            className={`text-base font-semibold tracking-tight ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            {PDV_PAYMENT_TEXTS.modalTitle}
          </h3>
          <p
            className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}
          >
            Escolha a forma, informe o valor e conclua a venda.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label={PDV_PAYMENT_TEXTS.ariaClose}
        className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${
          dark
            ? "text-slate-400 hover:bg-white/10 hover:text-white"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

interface PaymentSummaryProps {
  totalCart: number;
  remainingAmount: number;
  changeAmount: number;
  isDarkMode?: boolean;
}

/** Resumo financeiro: total em destaque, barra de progresso, restante e troco. */
export function PaymentSummary({
  totalCart,
  remainingAmount,
  changeAmount,
  isDarkMode,
}: PaymentSummaryProps) {
  const dark = isDarkMode ?? false;
  const paid = Math.max(0, totalCart - remainingAmount + changeAmount);
  const progress = totalCart > 0 ? Math.min(100, (paid / totalCart) * 100) : 0;
  const isPaid = remainingAmount <= 0 && totalCart > 0;

  const muted = dark ? "text-slate-400" : "text-slate-500";

  return (
    <div className="space-y-4">
      <div>
        <p className={`text-xs font-medium ${muted}`}>
          {PDV_PAYMENT_TEXTS.totalSale}
        </p>
        <p
          className={`mt-1 text-4xl font-semibold tracking-tight tabular-nums ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          {formatCurrency(totalCart)}
        </p>
      </div>

      {/* Progresso do pagamento */}
      <div>
        <div
          className={`h-2 w-full overflow-hidden rounded-full ${
            dark ? "bg-white/10" : "bg-slate-200/80"
          }`}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-label="Progresso do pagamento"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${
              isPaid ? "bg-emerald-500" : "bg-indigo-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className={`mt-1.5 flex justify-between text-[11px] ${muted}`}>
          <span>Pago {formatCurrency(paid)}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div
          className={`rounded-2xl p-3.5 ring-1 transition-colors ${
            isPaid
              ? dark
                ? "bg-white/5 ring-white/5"
                : "bg-white ring-slate-200"
              : dark
                ? "bg-amber-500/10 ring-amber-500/20"
                : "bg-amber-50 ring-amber-200/70"
          }`}
        >
          <p className={`text-[11px] font-medium ${muted}`}>
            {PDV_PAYMENT_TEXTS.remaining}
          </p>
          <p
            className={`mt-0.5 text-xl font-semibold tabular-nums ${
              isPaid ? muted : dark ? "text-amber-300" : "text-amber-600"
            }`}
          >
            {formatCurrency(Math.max(0, remainingAmount))}
          </p>
        </div>

        <div
          className={`rounded-2xl p-3.5 ring-1 transition-colors ${
            changeAmount > 0
              ? dark
                ? "bg-emerald-500/10 ring-emerald-500/20"
                : "bg-emerald-50 ring-emerald-200/70"
              : dark
                ? "bg-white/5 ring-white/5"
                : "bg-white ring-slate-200"
          }`}
        >
          <p className={`text-[11px] font-medium ${muted}`}>
            {PDV_PAYMENT_TEXTS.change}
          </p>
          <p
            className={`mt-0.5 text-xl font-semibold tabular-nums ${
              changeAmount > 0
                ? dark
                  ? "text-emerald-300"
                  : "text-emerald-600"
                : muted
            }`}
          >
            {formatCurrency(changeAmount)}
          </p>
        </div>
      </div>
    </div>
  );
}
