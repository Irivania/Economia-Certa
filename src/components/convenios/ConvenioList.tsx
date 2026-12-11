"use client";

import React, { useState } from "react";
import {
  PartnerItem,
  UpdatePartnerPayload,
  parseMoney,
  formatBrl,
} from "@/types/convenios";
import { ConvenioEditModal } from "./ConvenioEditModal";

export type { PartnerItem, UpdatePartnerPayload };

interface ConvenioListProps {
  partners: PartnerItem[];
  loading: boolean;
  isDarkMode: boolean;
  onUpdatePartner?: (
    id: string,
    payload: UpdatePartnerPayload,
  ) => Promise<void> | void;
  onToggleActivePartner?: (partner: PartnerItem) => Promise<void> | void;
  onDeletePartner?: (partner: PartnerItem) => Promise<void> | void;
}

export function ConvenioList({
  partners,
  loading,
  isDarkMode,
  onUpdatePartner,
  onToggleActivePartner,
  onDeletePartner,
}: ConvenioListProps) {
  const [editingPartner, setEditingPartner] = useState<PartnerItem | null>(
    null,
  );

  const companyPartners = partners.filter((p) => p.type === "COMPANY_PARTNER");
  const unlinkedEmployees = partners.filter(
    (p) =>
      p.type === "EMPLOYEE" &&
      !companyPartners.some((comp) => comp.id === p.companyPartnerId),
  );

  const handleConfirmDelete = async (partner: PartnerItem) => {
    if (!onDeletePartner) return;
    const label =
      partner.type === "COMPANY_PARTNER"
        ? `a empresa "${partner.name}"`
        : `o funcionário "${partner.name}"`;
    if (window.confirm(`Deseja realmente excluir ${label}?`)) {
      await onDeletePartner(partner);
    }
  };

  return (
    <div
      className={`lg:col-span-2 p-6 rounded-3xl border shadow-xl ${
        isDarkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      <h3 className="text-sm font-black uppercase tracking-wider mb-4">
        Empresas Parceiras &amp; Funcionários Vinculados
      </h3>

      {loading ? (
        <p className="text-center py-12 text-xs opacity-50 font-mono">
          Carregando convênios...
        </p>
      ) : partners.length === 0 ? (
        <p className="text-center py-12 text-xs opacity-50 font-mono">
          Nenhum convênio cadastrado.
        </p>
      ) : (
        <div className="space-y-6">
          {companyPartners.map((comp) => {
            const employees = partners.filter(
              (p) => p.companyPartnerId === comp.id,
            );
            const compDebt = parseMoney(comp.currentBalance);
            const compLimit = parseMoney(comp.creditLimit);
            const compDiscount = parseMoney(comp.discountPercentage);
            const isOverLimit = compLimit > 0 && compDebt > compLimit;
            const isInactive = comp.active === false;

            return (
              <div
                key={comp.id}
                className={`p-4 rounded-2xl border space-y-3 transition ${
                  isInactive
                    ? "opacity-60 border-slate-500/20 bg-slate-500/5"
                    : isOverLimit
                      ? "border-rose-500/40 bg-rose-500/5"
                      : "border-slate-500/20 bg-slate-500/5"
                }`}
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-500/10 pb-3">
                  <div>
                    <div className="font-extrabold text-sm flex flex-wrap items-center gap-2">
                      <span>🏢</span> {comp.name}
                      <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono font-bold">
                        Empresa Parceira
                      </span>
                      {isInactive && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-500/20 font-mono font-bold">
                          Inativa
                        </span>
                      )}
                      {isOverLimit && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 font-mono font-bold">
                          Limite Excedido
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] opacity-60 font-mono mt-0.5">
                      CNPJ: {comp.document || "Não informado"} | Tel:{" "}
                      {comp.phone || "N/A"} | Desconto: {compDiscount}%
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right font-mono">
                      <div className="text-[10px] opacity-60 uppercase font-bold">
                        Saldo / Limite Mensal
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          isOverLimit
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-indigo-600 dark:text-indigo-400"
                        }`}
                      >
                        {formatBrl(compDebt)} /{" "}
                        <span className="opacity-70">
                          {formatBrl(compLimit)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingPartner(comp)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-slate-500/20 hover:bg-indigo-500/10 hover:text-indigo-600 transition cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActivePartner?.(comp)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-slate-500/20 hover:bg-amber-500/10 hover:text-amber-600 transition cursor-pointer"
                      >
                        {isInactive ? "Ativar" : "Inativar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(comp)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-rose-500/20 text-rose-600 hover:bg-rose-500/10 transition cursor-pointer"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pl-4 sm:pl-6 space-y-2">
                  <div className="text-[11px] font-black uppercase tracking-wider opacity-50">
                    Funcionários Vinculados ({employees.length})
                  </div>

                  {employees.length === 0 ? (
                    <p className="text-xs italic opacity-40 font-mono">
                      Nenhum funcionário cadastrado nesta empresa ainda.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {employees.map((emp) => {
                        const empDebt = parseMoney(emp.currentBalance);
                        const empLimit = parseMoney(emp.creditLimit);
                        const empDiscount = parseMoney(emp.discountPercentage);
                        const empInactive = emp.active === false;

                        return (
                          <div
                            key={emp.id}
                            className={`p-3 rounded-xl border ${
                              isDarkMode
                                ? "bg-slate-900 border-slate-800"
                                : "bg-white border-slate-200"
                            } ${empInactive ? "opacity-60" : ""} flex flex-col justify-between gap-2 text-xs`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <div className="font-bold flex items-center gap-1.5 flex-wrap">
                                  <span>👤</span> {emp.name}
                                  {empInactive && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-500/20 font-mono">
                                      Inativo
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] opacity-60 font-mono">
                                  CPF: {emp.document || "N/A"} | Desc:{" "}
                                  {empDiscount}%
                                </div>
                              </div>
                              <div className="text-right font-mono">
                                <div className="font-bold">
                                  {formatBrl(empDebt)}
                                </div>
                                <div className="text-[10px] opacity-50">
                                  Lim: {formatBrl(empLimit)}
                                </div>
                              </div>
                            </div>

                            <div className="flex justify-end gap-1.5 pt-1 border-t border-slate-500/10">
                              <button
                                type="button"
                                onClick={() => setEditingPartner(emp)}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-500/20 hover:bg-indigo-500/10 hover:text-indigo-600 transition cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleActivePartner?.(emp)}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-500/20 hover:bg-amber-500/10 hover:text-amber-600 transition cursor-pointer"
                              >
                                {empInactive ? "Ativar" : "Inativar"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(emp)}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold border border-rose-500/20 text-rose-600 hover:bg-rose-500/10 transition cursor-pointer"
                              >
                                Excluir
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {unlinkedEmployees.length > 0 && (
            <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2">
              <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                Funcionários sem empresa vinculada ({unlinkedEmployees.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {unlinkedEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    className={`p-3 rounded-xl border ${
                      isDarkMode
                        ? "bg-slate-900 border-slate-800"
                        : "bg-white border-slate-200"
                    } flex justify-between items-center text-xs`}
                  >
                    <div>
                      <div className="font-bold">👤 {emp.name}</div>
                      <div className="text-[10px] opacity-60 font-mono">
                        CPF: {emp.document || "N/A"} | Desc:{" "}
                        {parseMoney(emp.discountPercentage)}%
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingPartner(emp)}
                        className="px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-500/20 cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(emp)}
                        className="px-2 py-1 rounded-lg text-[10px] font-bold border border-rose-500/20 text-rose-600 cursor-pointer"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {onUpdatePartner && (
        <ConvenioEditModal
          partner={editingPartner}
          companyPartners={companyPartners}
          isDarkMode={isDarkMode}
          onClose={() => setEditingPartner(null)}
          onSave={onUpdatePartner}
        />
      )}
    </div>
  );
}
