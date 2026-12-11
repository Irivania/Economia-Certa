import { useEffect, useState } from "react";
import { getCompanyId } from "@/lib/companySession";
import type { CompanyReceiptInfo } from "@/types/pdv/receipt";

/** Carrega os dados da empresa para o cabeçalho do cupom */
export function useCompanyReceiptInfo(enabled: boolean) {
  const [companyInfo, setCompanyInfo] = useState<CompanyReceiptInfo>({});

  useEffect(() => {
    if (!enabled) return;

    const companyId = getCompanyId();
    if (!companyId) return;

    const controller = new AbortController();

    void fetch(`/api/company?companyId=${encodeURIComponent(companyId)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("Não foi possível carregar os dados da empresa.");
        return (await response.json()) as CompanyReceiptInfo;
      })
      .then(setCompanyInfo)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        console.error("[PDV] Erro ao carregar dados da empresa:", error);
        setCompanyInfo({});
      });

    return () => controller.abort();
  }, [enabled]);

  return companyInfo;
}
