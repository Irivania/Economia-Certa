"use client";

import React, { useEffect, useRef } from "react";

interface ConvenioFormProps {
  mode: "COMPANY_PARTNER" | "EMPLOYEE";
  setMode: (mode: "COMPANY_PARTNER" | "EMPLOYEE") => void;
  selectedCompanyId: string;
  setSelectedCompanyId: (id: string) => void;
  companyPartners: Array<{ id: string; name: string; document: string | null }>;
  document: string;
  setDocument: (doc: string) => void;
  handleFetchCnpj: (cnpj: string) => void;
  fetchingCnpj: boolean;
  name: string;
  setName: (name: string) => void;
  phone: string;
  setPhone: (phone: string) => void;
  creditLimit: string | number;
  setCreditLimit: (limit: number) => void;
  discountPercentage: string;
  setDiscountPercentage: (disc: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isDarkMode: boolean;
}

function parseLimitToNumber(value: string | number): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const text = String(value ?? "").trim();
  if (!text) return 0;

  if (text.includes(",")) {
    const cleaned = text.replace(/[^\d,]/g, "").replace(",", ".");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  const parsed = Number(text.replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatBrlInput(value: string | number): string {
  const amount = parseLimitToNumber(value);
  if (amount <= 0) return "";

  return amount.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatCpfInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function ConvenioForm({
  mode,
  setMode,
  selectedCompanyId,
  setSelectedCompanyId,
  companyPartners,
  document,
  setDocument,
  handleFetchCnpj,
  fetchingCnpj,
  name,
  setName,
  phone,
  setPhone,
  creditLimit,
  setCreditLimit,
  discountPercentage,
  setDiscountPercentage,
  onSubmit,
  isDarkMode,
}: ConvenioFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const companyTabRef = useRef<HTMLButtonElement>(null);
  const employeeTabRef = useRef<HTMLButtonElement>(null);
  const cnpjInputRef = useRef<HTMLInputElement>(null);
  const employeeCompanySelectRef = useRef<HTMLSelectElement>(null);
  const cpfInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const isFirstMountRef = useRef(true);

  const cpfDigitsCount = document.replace(/\D/g, "").length;
  const isCpfIncomplete = mode === "EMPLOYEE" && cpfDigitsCount < 11;

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      if (mode === "COMPANY_PARTNER") {
        cnpjInputRef.current?.focus();
      }
      return;
    }

    if (mode === "COMPANY_PARTNER") {
      cnpjInputRef.current?.focus();
    } else {
      employeeCompanySelectRef.current?.focus();
    }
  }, [mode]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;

    e.preventDefault();
    const nextMode =
      mode === "COMPANY_PARTNER" ? "EMPLOYEE" : "COMPANY_PARTNER";
    setMode(nextMode);

    requestAnimationFrame(() => {
      if (nextMode === "COMPANY_PARTNER") {
        companyTabRef.current?.focus();
      } else {
        employeeTabRef.current?.focus();
      }
    });
  };

  const handleCreditLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    if (!digits) {
      setCreditLimit(0);
      return;
    }

    const numericValue = Number(digits) / 100;
    setCreditLimit(numericValue);
  };

  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/[^0-9.,]/g, "");
    setDiscountPercentage(sanitized);
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCpfInput(e.target.value);
    const nextDigitsCount = formatted.replace(/\D/g, "").length;
    setDocument(formatted);

    if (nextDigitsCount === 11 && cpfDigitsCount < 11) {
      requestAnimationFrame(() => {
        nameInputRef.current?.focus();
      });
    }
  };

  const handleCpfKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      (e.key === "Tab" && !e.shiftKey) ||
      e.key === "ArrowDown" ||
      e.key === "Enter"
    ) {
      if (cpfDigitsCount < 11) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;

    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.tagName === "SELECT" && !e.altKey) {
      return;
    }

    if (
      e.key === "ArrowDown" &&
      target === cpfInputRef.current &&
      cpfDigitsCount < 11
    ) {
      e.preventDefault();
      return;
    }

    const form = formRef.current;
    if (!form) return;

    const focusables = Array.from(
      form.querySelectorAll<HTMLElement>(
        "select:not([disabled]), input:not([disabled]):not([type='hidden'])",
      ),
    ).filter((el) => el.offsetParent !== null);

    const currentIndex = focusables.indexOf(target);
    if (currentIndex === -1) return;

    e.preventDefault();

    const nextIndex =
      e.key === "ArrowDown"
        ? (currentIndex + 1) % focusables.length
        : (currentIndex - 1 + focusables.length) % focusables.length;

    focusables[nextIndex]?.focus();
  };

  return (
    <div
      className={`p-6 rounded-3xl border shadow-xl ${
        isDarkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      <h3 className="text-sm font-black uppercase tracking-wider mb-4">
        Novo Cadastro de Convênio
      </h3>

      <div
        role="tablist"
        aria-label="Tipo de cadastro de convênio"
        onKeyDown={handleTabKeyDown}
        className="flex gap-2 mb-4"
      >
        <button
          ref={companyTabRef}
          type="button"
          role="tab"
          aria-selected={mode === "COMPANY_PARTNER"}
          tabIndex={mode === "COMPANY_PARTNER" ? 0 : -1}
          onClick={() => setMode("COMPANY_PARTNER")}
          className={`flex-1 py-2 text-[11px] font-extrabold rounded-xl border transition cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500 ${
            mode === "COMPANY_PARTNER"
              ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
              : "bg-slate-500/10 border-slate-500/20 opacity-70"
          }`}
        >
          🏢 Empresa Parceira
        </button>
        <button
          ref={employeeTabRef}
          type="button"
          role="tab"
          aria-selected={mode === "EMPLOYEE"}
          tabIndex={mode === "EMPLOYEE" ? 0 : -1}
          onClick={() => setMode("EMPLOYEE")}
          className={`flex-1 py-2 text-[11px] font-extrabold rounded-xl border transition cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500 ${
            mode === "EMPLOYEE"
              ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
              : "bg-slate-500/10 border-slate-500/20 opacity-70"
          }`}
        >
          👤 Funcionário
        </button>
      </div>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        onKeyDown={handleFormKeyDown}
        className="space-y-4 text-xs"
      >
        {mode === "EMPLOYEE" && (
          <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-1">
            <label className="block font-bold text-indigo-600 dark:text-indigo-400">
              Empresa Parceira Vinculada *
            </label>
            <select
              ref={employeeCompanySelectRef}
              value={selectedCompanyId}
              onChange={(e) => {
                setSelectedCompanyId(e.target.value);
                if (e.target.value) {
                  requestAnimationFrame(() => {
                    cpfInputRef.current?.focus();
                  });
                }
              }}
              className="w-full px-3 py-2 border rounded-xl bg-white dark:bg-slate-950 font-bold font-mono text-xs border-slate-500/20 outline-none"
              required
            >
              <option value="">-- Selecionar Empresa Mãe --</option>
              {companyPartners.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  🏢 {comp.name} ({comp.document || "Sem CNPJ"})
                </option>
              ))}
            </select>
          </div>
        )}

        {mode === "COMPANY_PARTNER" && (
          <div>
            <label className="block font-bold mb-1 opacity-80">
              CNPJ (Busca Automática)
            </label>
            <div className="relative">
              <input
                ref={cnpjInputRef}
                type="text"
                placeholder="00.000.000/0001-00"
                value={document}
                onChange={(e) => setDocument(e.target.value)}
                onBlur={(e) => handleFetchCnpj(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono border-slate-500/20 outline-none focus:border-indigo-500"
              />
              {fetchingCnpj && (
                <span className="absolute right-3 top-2.5 text-[10px] text-indigo-600 font-bold animate-pulse">
                  A consultar...
                </span>
              )}
            </div>
          </div>
        )}

        {mode === "EMPLOYEE" && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-bold opacity-80">CPF *</label>
              <span
                className={`text-[10px] font-mono ${
                  cpfDigitsCount === 11
                    ? "text-emerald-600 dark:text-emerald-400 font-bold"
                    : "text-amber-600 dark:text-amber-400 font-semibold"
                }`}
              >
                {cpfDigitsCount}/11 dígitos
              </span>
            </div>
            <input
              ref={cpfInputRef}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              placeholder="000.000.000-00"
              value={formatCpfInput(document)}
              onChange={handleCpfChange}
              onKeyDown={handleCpfKeyDown}
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono border-slate-500/20 outline-none focus:border-indigo-500"
              required
            />
          </div>
        )}

        <div>
          <label className="block font-bold mb-1 opacity-80">
            {mode === "COMPANY_PARTNER"
              ? "Razão Social da Empresa"
              : "Nome Completo do Funcionário"}
          </label>
          <input
            ref={nameInputRef}
            type="text"
            disabled={isCpfIncomplete}
            placeholder={
              isCpfIncomplete
                ? "Complete os 11 dígitos do CPF para liberar"
                : mode === "COMPANY_PARTNER"
                  ? "Ex: Empresa XYZ Ltda"
                  : "Ex: João da Silva"
            }
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`w-full px-3 py-2 border rounded-xl uppercase border-slate-500/20 outline-none focus:border-indigo-500 ${
              isCpfIncomplete
                ? "bg-slate-200/70 dark:bg-slate-900/50 opacity-50 cursor-not-allowed"
                : "bg-slate-50 dark:bg-slate-950"
            }`}
            required
          />
        </div>

        <div>
          <label className="block font-bold mb-1 opacity-80">Telefone</label>
          <input
            type="text"
            placeholder="(00) 00000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono border-slate-500/20 outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block font-bold mb-1 opacity-80">
              Limite Crédito (R$)
            </label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="R$ 0,00"
              value={formatBrlInput(creditLimit)}
              onChange={handleCreditLimitChange}
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono font-bold border-slate-500/20 outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block font-bold mb-1 opacity-80">
              Desconto (%)
            </label>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0%"
              value={discountPercentage}
              onChange={handleDiscountChange}
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono font-bold border-slate-500/20 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold shadow-lg shadow-indigo-600/25 transition cursor-pointer"
        >
          {mode === "COMPANY_PARTNER"
            ? "Cadastrar Empresa Parceira 🏢"
            : "Cadastrar Funcionário 👤"}
        </button>
      </form>
    </div>
  );
}
