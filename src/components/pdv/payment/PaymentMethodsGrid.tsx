"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Banknote,
  QrCode,
  CreditCard,
  Handshake,
  Wallet,
  Plus,
  CornerDownLeft,
  type LucideIcon,
} from "lucide-react";
import {
  PAYMENT_METHODS,
  QUICK_CASH_AMOUNTS,
  PDV_PAYMENT_TEXTS,
  PaymentMethodId,
} from "@/constants/pdvPaymentConstants";
import { formatMethodName } from "@/utils/pdvPaymentUtils";
import { formatBRL } from "@/lib/pdv/format";
import { Kbd } from "./Kbd";

export interface AgreementCustomerOption {
  id: string;
  name: string;
  document?: string | null;
  type?: string;
}

interface PaymentMethodsGridProps {
  selectedMethodIndex: number;
  onSelectMethod: (idx: number) => void;
  activeMethod: PaymentMethodId;
  displayAmount: string;
  onAmountChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddSplit: () => void;
  onQuickCash: (value: number) => void;
  remainingAmount: number;
  amountInputRef: React.RefObject<HTMLInputElement | null>;
  agreementCustomerSearchRef: React.RefObject<HTMLInputElement | null>;
  isDarkMode?: boolean;
  agreementCustomers?: AgreementCustomerOption[];
  selectedCustomerId?: string;
  onSelectCustomer?: (customerId: string) => void;
}

/** Ícone por forma de pagamento (pelo nome, para não depender dos IDs). */
function getMethodIcon(label: string): LucideIcon {
  const l = label.toLowerCase();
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

function isAgreementMethod(method: PaymentMethodId): boolean {
  const normalized = String(method).toLowerCase();
  return (
    normalized.includes("convenio") ||
    normalized.includes("convênio") ||
    normalized.includes("agreement")
  );
}

export function PaymentMethodsGrid({
  selectedMethodIndex,
  onSelectMethod,
  activeMethod,
  displayAmount,
  onAmountChange,
  onAddSplit,
  onQuickCash,
  remainingAmount,
  amountInputRef,
  agreementCustomerSearchRef,
  isDarkMode,
  agreementCustomers = [],
  selectedCustomerId = "",
  onSelectCustomer,
}: PaymentMethodsGridProps) {
  const dark = isDarkMode ?? false;
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const showAgreementCustomer = isAgreementMethod(activeMethod);
  const [agreementSearchTerm, setAgreementSearchTerm] = useState("");
  const wasShowingAgreementCustomer = useRef(false);

  useEffect(() => {
    if (showAgreementCustomer) {
      agreementCustomerSearchRef.current?.focus();
    } else {
      if (wasShowingAgreementCustomer.current) {
        amountInputRef.current?.focus();
      }
    }
    wasShowingAgreementCustomer.current = showAgreementCustomer;
  }, [agreementCustomerSearchRef, amountInputRef, showAgreementCustomer]);

  const normalizedSearch = agreementSearchTerm
    .trim()
    .toLocaleLowerCase("pt-BR");
  const searchDigits = agreementSearchTerm.replace(/\D/g, "");
  const filteredAgreementCustomers = agreementCustomers.filter((customer) => {
    if (!normalizedSearch) return true;
    const nameMatches = customer.name
      .toLocaleLowerCase("pt-BR")
      .includes(normalizedSearch);
    const documentMatches =
      searchDigits.length > 0 &&
      (customer.document ?? "").replace(/\D/g, "").includes(searchDigits);
    return nameMatches || documentMatches;
  });

  const selectCustomer = (customer: AgreementCustomerOption) => {
    onSelectCustomer?.(customer.id);
    setAgreementSearchTerm(customer.name);
    requestAnimationFrame(() => amountInputRef.current?.focus());
  };

  return (
    <div className="space-y-5">
      {/* 1. Forma de pagamento */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h4
            className={`text-sm font-semibold ${dark ? "text-white" : "text-slate-900"}`}
          >
            Forma de pagamento
          </h4>
          <span className={`flex items-center gap-1 text-[11px] ${muted}`}>
            <Kbd isDarkMode={dark}>F1</Kbd>–<Kbd isDarkMode={dark}>F5</Kbd>
          </span>
        </div>

        <div
          className="grid grid-cols-3 gap-2 sm:grid-cols-5"
          role="radiogroup"
        >
          {PAYMENT_METHODS.map((m, idx) => {
            const isSelected = idx === selectedMethodIndex;
            const Icon = getMethodIcon(m.label);
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-keyshortcuts={`F${idx + 1}`}
                onClick={() => onSelectMethod(idx)}
                className={`group relative flex flex-col items-center gap-2 rounded-2xl px-2 pb-3 pt-4 text-center outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isSelected
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-600"
                    : dark
                      ? "bg-white/5 text-slate-200 ring-1 ring-white/10 hover:bg-white/10"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-indigo-300 hover:bg-indigo-50/50"
                }`}
              >
                <span className="absolute right-1.5 top-1.5">
                  <Kbd
                    isDarkMode={dark}
                    tone={isSelected ? "inverted" : "default"}
                  >
                    F{idx + 1}
                  </Kbd>
                </span>
                <Icon
                  className={`h-6 w-6 ${
                    isSelected
                      ? "text-white"
                      : dark
                        ? "text-indigo-300"
                        : "text-indigo-600"
                  }`}
                  strokeWidth={1.75}
                />
                <span className="text-xs font-medium leading-tight">
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1b. Seleção de cliente ao escolher Convênio */}
      {showAgreementCustomer && (
        <section>
          <label
            htmlFor="agreement-customer-select"
            className={`mb-2 block text-sm font-semibold ${dark ? "text-white" : "text-slate-900"}`}
          >
            Cliente do convênio
          </label>
          <input
            ref={agreementCustomerSearchRef}
            id="agreement-customer-select"
            type="search"
            value={agreementSearchTerm}
            onChange={(e) => setAgreementSearchTerm(e.target.value)}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={agreementCustomers.length > 0}
            aria-controls="agreement-customer-results"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && filteredAgreementCustomers.length) {
                e.preventDefault();
                document
                  .getElementById("agreement-customer-results")
                  ?.querySelector<HTMLButtonElement>('[role="option"]')
                  ?.focus();
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (filteredAgreementCustomers.length === 1) {
                  selectCustomer(filteredAgreementCustomers[0]);
                } else if (filteredAgreementCustomers.length > 1) {
                  document
                    .getElementById("agreement-customer-results")
                    ?.querySelector<HTMLButtonElement>('[role="option"]')
                    ?.focus();
                }
              }
            }}
            aria-label="Buscar cliente por nome, CPF ou CNPJ"
            placeholder="Buscar por nome, CPF ou CNPJ..."
            className={`mb-2 h-10 w-full rounded-xl px-3 text-sm outline-none ring-1 focus:ring-2 focus:ring-indigo-500 ${
              dark
                ? "bg-white/5 text-white ring-white/10 placeholder:text-slate-500"
                : "bg-white text-slate-900 ring-slate-200 placeholder:text-slate-400"
            }`}
          />
          <div
            id="agreement-customer-results"
            role="listbox"
            aria-label="Resultados de clientes do convênio"
            className={`max-h-48 overflow-y-auto rounded-xl ring-1 ${
              dark ? "bg-slate-900 ring-white/10" : "bg-white ring-slate-200"
            }`}
          >
            {agreementCustomers.length === 0 ? (
              <p className="px-3 py-2 text-sm text-slate-500">
                Nenhum cliente de convênio disponível
              </p>
            ) : filteredAgreementCustomers.length === 0 ? (
              <p className="px-3 py-2 text-sm text-slate-500">
                Nenhum cliente encontrado
              </p>
            ) : (
              filteredAgreementCustomers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  role="option"
                  aria-selected={selectedCustomerId === customer.id}
                  onClick={() => selectCustomer(customer)}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                    e.preventDefault();
                    const options = Array.from(
                      document.querySelectorAll<HTMLButtonElement>(
                        '#agreement-customer-results [role="option"]',
                      ),
                    );
                    const currentIndex = options.indexOf(e.currentTarget);
                    const nextIndex =
                      e.key === "ArrowDown"
                        ? Math.min(currentIndex + 1, options.length - 1)
                        : currentIndex > 0
                          ? currentIndex - 1
                          : -1;
                    if (nextIndex === -1) {
                      agreementCustomerSearchRef.current?.focus();
                    } else {
                      options[nextIndex]?.focus();
                    }
                  }}
                  className={`flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left text-sm transition ${
                    selectedCustomerId === customer.id
                      ? dark
                        ? "bg-indigo-500/20 text-indigo-200"
                        : "bg-indigo-50 text-indigo-800"
                      : dark
                        ? "text-slate-200 hover:bg-white/10"
                        : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="font-medium">{customer.name}</span>
                  {customer.document && (
                    <span className="text-xs opacity-70">
                      {customer.document}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </section>
      )}

      {/* 2. Valor */}
      <section>
        <label
          htmlFor="split-amount-input"
          className={`mb-2.5 block text-sm font-semibold ${dark ? "text-white" : "text-slate-900"}`}
        >
          {PDV_PAYMENT_TEXTS.amountLabel(formatMethodName(activeMethod))}
        </label>

        <div className="flex gap-2">
          <div
            className={`flex flex-1 items-center rounded-2xl px-4 ring-1 transition-shadow focus-within:ring-2 focus-within:ring-indigo-500 ${
              dark ? "bg-white/5 ring-white/10" : "bg-white ring-slate-200"
            }`}
          >
            <input
              id="split-amount-input"
              ref={amountInputRef}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="R$ 0,00"
              value={displayAmount ? `R$ ${displayAmount}` : "R$ 0,00"}
              onChange={onAmountChange}
              onKeyDown={(e) => {
                e.stopPropagation();
                // Enter adiciona a parcela imediatamente
                if (e.key === "Enter") {
                  e.preventDefault();
                  onAddSplit();
                }
              }}
              className={`h-14 w-full bg-transparent text-right text-2xl font-semibold tabular-nums outline-none ${
                dark
                  ? "text-white placeholder:text-slate-600"
                  : "text-slate-900 placeholder:text-slate-300"
              }`}
            />
          </div>

          <button
            type="button"
            onClick={onAddSplit}
            aria-keyshortcuts="Enter"
            className="inline-flex h-14 shrink-0 items-center gap-2 rounded-2xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">
              {PDV_PAYMENT_TEXTS.addSplitButton}
            </span>
            <CornerDownLeft className="h-3.5 w-3.5 opacity-70" />
          </button>
        </div>

        {/* Notas rápidas (só para dinheiro) — altura reservada para não "pular" */}
        <div className="mt-3 min-h-8">
          {activeMethod === "CASH" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onQuickCash(remainingAmount)}
                className={`h-8 rounded-full px-3 text-xs font-semibold tabular-nums transition ${
                  dark
                    ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                    : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {PDV_PAYMENT_TEXTS.exactCash(
                  formatBRL(remainingAmount).replace("R$ ", ""),
                )}
              </button>
              {QUICK_CASH_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onQuickCash(amt)}
                  className={`h-8 rounded-full px-3 text-xs font-medium tabular-nums transition ${
                    dark
                      ? "bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                  }`}
                >
                  R$ {amt}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
