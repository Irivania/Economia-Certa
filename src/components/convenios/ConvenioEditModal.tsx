"use client";

import React, { useState } from "react";
import {
  PartnerItem,
  UpdatePartnerPayload,
  parseMoney,
  formatBrl,
  formatCpfInput,
} from "@/types/convenios";

interface ConvenioEditModalProps {
  partner: PartnerItem | null;
  companyPartners: PartnerItem[];
  isDarkMode: boolean;
  onClose: () => void;
  onSave: (id: string, payload: UpdatePartnerPayload) => Promise<void> | void;
}

interface ConvenioEditFormProps {
  partner: PartnerItem;
  companyPartners: PartnerItem[];
  isDarkMode: boolean;
  onClose: () => void;
  onSave: (id: string, payload: UpdatePartnerPayload) => Promise<void> | void;
}

function ConvenioEditForm({
  partner,
  companyPartners,
  isDarkMode,
  onClose,
  onSave,
}: ConvenioEditFormProps) {
  const isEmployee = partner.type === "EMPLOYEE";

  const [name, setName] = useState(partner.name || "");
  const [document, setDocument] = useState(
    isEmployee
      ? formatCpfInput(partner.document || "")
      : partner.document || "",
  );
  const [phone, setPhone] = useState(partner.phone || "");
  const [creditLimit, setCreditLimit] = useState<number>(
    parseMoney(partner.creditLimit),
  );
  const [discount, setDiscount] = useState(() => {
    const disc = parseMoney(partner.discountPercentage);
    return disc > 0 ? String(disc) : "";
  });
  const [companyPartnerId, setCompanyPartnerId] = useState(
    partner.companyPartnerId || "",
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDoc = isEmployee ? document.replace(/\D/g, "") : document.trim();
    if (isEmployee && cleanDoc.length !== 11) return;

    try {
      setSaving(true);
      await onSave(partner.id, {
        name: name.trim(),
        document: cleanDoc,
        phone: phone.trim(),
        creditLimit: Math.max(0, creditLimit),
        discountPercentage: discount.trim() ? discount.replace(",", ".") : "0",
        companyPartnerId: isEmployee ? companyPartnerId || null : null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl ${
          isDarkMode
            ? "bg-slate-900 border-slate-800 text-slate-100"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <h4 className="text-sm font-black uppercase tracking-wider mb-4">
          Editar {isEmployee ? "Funcionário" : "Empresa Parceira"}
        </h4>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {isEmployee && (
            <div>
              <label className="block font-bold mb-1 opacity-80">
                Empresa Parceira Vinculada
              </label>
              <select
                value={companyPartnerId}
                onChange={(e) => setCompanyPartnerId(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono border-slate-500/20 outline-none"
              >
                <option value="">-- Sem Empresa Vinculada --</option>
                {companyPartners.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold mb-1 opacity-80">
              {isEmployee ? "Nome Completo" : "Razão Social"}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 uppercase border-slate-500/20 outline-none"
              required
            />
          </div>

          <div>
            <label className="block font-bold mb-1 opacity-80">
              {isEmployee ? "CPF (11 dígitos)" : "CNPJ"}
            </label>
            <input
              type="text"
              value={document}
              onChange={(e) =>
                setDocument(
                  isEmployee ? formatCpfInput(e.target.value) : e.target.value,
                )
              }
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono border-slate-500/20 outline-none"
            />
          </div>

          <div>
            <label className="block font-bold mb-1 opacity-80">Telefone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono border-slate-500/20 outline-none"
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
                value={creditLimit > 0 ? formatBrl(creditLimit) : ""}
                placeholder="R$ 0,00"
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "");
                  setCreditLimit(digits ? Number(digits) / 100 : 0);
                }}
                className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono font-bold border-slate-500/20 outline-none"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 opacity-80">
                Desconto (%)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0%"
                value={discount}
                onChange={(e) =>
                  setDiscount(e.target.value.replace(/[^0-9.,]/g, ""))
                }
                className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 font-mono font-bold border-slate-500/20 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-500/20 font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold cursor-pointer disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConvenioEditModal({
  partner,
  companyPartners,
  isDarkMode,
  onClose,
  onSave,
}: ConvenioEditModalProps) {
  if (!partner) return null;

  return (
    <ConvenioEditForm
      key={partner.id}
      partner={partner}
      companyPartners={companyPartners}
      isDarkMode={isDarkMode}
      onClose={onClose}
      onSave={onSave}
    />
  );
}
