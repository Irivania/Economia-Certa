"use client";

import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/features/dashboard/hooks/useToast";
import { getCompanyId } from "@/lib/companySession";
import { apiFetch } from "@/lib/apiClient";
import { PartnerItem, UpdatePartnerPayload } from "@/types/convenios";

const subscribeToHydration = () => () => {};

export type RegistrationMode = "COMPANY_PARTNER" | "EMPLOYEE";

const DEFAULT_CREDIT_LIMIT = 0;

export function useConveniosPage() {
  const { isDarkMode } = useTheme();
  const companyId = getCompanyId();

  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const { toasts, addToast } = useToast();

  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchingCnpj, setFetchingCnpj] = useState(false);

  // Form state
  const [mode, setMode] = useState<RegistrationMode>("COMPANY_PARTNER");
  const [name, setName] = useState("");
  const [document, setDocument] = useState("");
  const [phone, setPhone] = useState("");
  const [creditLimit, setCreditLimit] = useState<number>(DEFAULT_CREDIT_LIMIT);
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [selectedCompanyId, setSelectedCompanyId] = useState("");

  const mounted = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );

  const loadPartners = useCallback(async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      const res = await apiFetch(`/api/partners?companyId=${companyId}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setPartners(data);
      }
    } catch (err) {
      console.error("Erro ao carregar parceiros:", err);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    let isMounted = true;

    async function fetchPartnersData() {
      if (!companyId) return;
      try {
        const res = await apiFetch(`/api/partners?companyId=${companyId}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data)) setPartners(data);
        }
      } catch (err) {
        console.error("Erro ao carregar parceiros:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchPartnersData();

    return () => {
      isMounted = false;
    };
  }, [companyId]);

  const companyPartners = partners.filter((p) => p.type === "COMPANY_PARTNER");

  const handleModeChange = (nextMode: RegistrationMode) => {
    setMode(nextMode);
    setSelectedCompanyId("");
    setDiscountPercentage("");
    setDocument("");
  };

  const handleSelectCompanyPartner = (companyPartnerId: string) => {
    setSelectedCompanyId(companyPartnerId);

    if (!companyPartnerId) {
      setDiscountPercentage("");
      return;
    }

    const parentCompany = companyPartners.find(
      (p) => p.id === companyPartnerId,
    );
    if (parentCompany) {
      const numericDiscount = Number(
        String(parentCompany.discountPercentage ?? "0").replace(",", "."),
      );
      setDiscountPercentage(
        Number.isFinite(numericDiscount) && numericDiscount > 0
          ? String(numericDiscount)
          : "",
      );
    }
  };

  const handleFetchCnpj = async (cnpjValue: string) => {
    const clean = cnpjValue.replace(/\D/g, "");
    if (clean.length !== 14) return;

    try {
      setFetchingCnpj(true);
      const res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${clean}`);
      if (res.ok) {
        const data = await res.json();
        if (data.razao_social || data.nome_fantasia) {
          setName(data.razao_social || data.nome_fantasia);
        }
        if (data.ddd_telefone_1) {
          setPhone(data.ddd_telefone_1);
        }
        addToast(
          "Sucesso",
          "Dados do CNPJ preenchidos automaticamente!",
          "success",
        );
      }
    } catch (err) {
      console.error("Erro ao buscar CNPJ automático:", err);
    } finally {
      setFetchingCnpj(false);
    }
  };

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      addToast("Atenção", "O nome ou razão social é obrigatório.", "warning");
      return;
    }

    if (mode === "EMPLOYEE" && !selectedCompanyId) {
      addToast(
        "Atenção",
        "Selecione a Empresa Parceira à qual este funcionário pertence.",
        "warning",
      );
      return;
    }

    const cleanDocument = document.replace(/\D/g, "");
    if (mode === "EMPLOYEE" && cleanDocument.length !== 11) {
      addToast(
        "Atenção",
        "Digite o CPF completo com os 11 números antes de cadastrar.",
        "warning",
      );
      return;
    }

    const normalizedCreditLimit = Number.isFinite(creditLimit)
      ? Math.max(0, creditLimit)
      : DEFAULT_CREDIT_LIMIT;

    const normalizedDiscount = discountPercentage.trim()
      ? discountPercentage.replace(",", ".")
      : "0";

    try {
      const res = await apiFetch("/api/partners", {
        method: "POST",
        body: JSON.stringify({
          companyId,
          type: mode,
          name,
          document: cleanDocument || document,
          phone,
          creditLimit: normalizedCreditLimit,
          discountPercentage: normalizedDiscount,
          companyPartnerId: mode === "EMPLOYEE" ? selectedCompanyId : null,
        }),
      });

      if (!res.ok) throw new Error("Erro ao cadastrar.");

      setName("");
      setDocument("");
      setPhone("");
      setCreditLimit(DEFAULT_CREDIT_LIMIT);
      setDiscountPercentage("");
      setSelectedCompanyId("");
      await loadPartners();
      addToast(
        "Sucesso",
        mode === "COMPANY_PARTNER"
          ? "Empresa parceira cadastrada com sucesso!"
          : "Funcionário vinculado cadastrado com sucesso!",
        "success",
      );
    } catch (err) {
      console.error(err);
      addToast("Atenção", "Não foi possível realizar o cadastro.", "warning");
    }
  };

  const handleUpdatePartner = async (
    id: string,
    payload: UpdatePartnerPayload,
  ) => {
    try {
      const res = await apiFetch(`/api/partners/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Erro ao atualizar convênio.");

      await loadPartners();
      addToast("Sucesso", "Cadastro atualizado com sucesso!", "success");
    } catch (err) {
      console.error(err);
      addToast("Atenção", "Não foi possível atualizar o cadastro.", "warning");
    }
  };

  const handleToggleActivePartner = async (partner: PartnerItem) => {
    try {
      const nextActive = !partner.active;
      const res = await apiFetch(`/api/partners/${partner.id}`, {
        method: "PATCH",
        body: JSON.stringify({ active: nextActive }),
      });

      if (!res.ok) throw new Error("Erro ao alterar status.");

      await loadPartners();
      addToast(
        "Sucesso",
        nextActive ? "Convênio reativado!" : "Convênio inativado!",
        "success",
      );
    } catch (err) {
      console.error(err);
      addToast("Atenção", "Não foi possível alterar o status.", "warning");
    }
  };

  const handleDeletePartner = async (partner: PartnerItem) => {
    try {
      const res = await apiFetch(`/api/partners/${partner.id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Erro ao excluir convênio.");

      await loadPartners();
      addToast("Sucesso", "Registro excluído com sucesso!", "success");
    } catch (err) {
      console.error(err);
      addToast(
        "Atenção",
        "Não foi possível excluir. Verifique se há vínculos ou lançamentos.",
        "warning",
      );
    }
  };

  return {
    isDarkMode,
    mounted,
    isCmdOpen,
    setIsCmdOpen,
    toasts,
    partners,
    companyPartners,
    loading,
    fetchingCnpj,
    mode,
    handleModeChange,
    name,
    setName,
    document,
    setDocument,
    phone,
    setPhone,
    creditLimit,
    setCreditLimit,
    discountPercentage,
    setDiscountPercentage,
    selectedCompanyId,
    handleSelectCompanyPartner,
    handleFetchCnpj,
    handleCreatePartner,
    handleUpdatePartner,
    handleToggleActivePartner,
    handleDeletePartner,
  };
}
