"use client";

import { useCallback } from "react";
import { createPortal } from "react-dom";
import { useIsClient } from "@/hooks/useIsClient";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useCompanyReceiptInfo } from "@/hooks/pdv/useCompanyReceiptInfo";
import { useSuccessModalShortcuts } from "@/hooks/pdv/useSuccessModalShortcuts";
import { buildReceiptHtml } from "@/lib/pdv/receipt/buildReceiptHtml";
import { printHtml } from "@/lib/pdv/receipt/printHtml";
import {
  extrairTributosRTC,
  formatReceiptId,
} from "@/lib/pdv/receipt/receiptUtils";
import type { SaleReceiptData } from "@/types/pdv/receipt";
import { SuccessHero } from "./success/SuccessHero";
import { ChangeHighlight } from "./success/ChangeHighlight";
import { SaleSummary } from "./success/SaleSummary";
import { SuccessActions } from "./success/SuccessActions";

interface SuccessModalProps {
  isOpen: boolean;
  saleId: string;
  changeAmount: number;
  saleData: SaleReceiptData | null;
  onClose: () => void;
  isDarkMode: boolean;
}

export function SuccessModal({
  isOpen,
  saleId,
  changeAmount,
  saleData,
  onClose,
  isDarkMode,
}: SuccessModalProps) {
  const isClient = useIsClient();
  const companyInfo = useCompanyReceiptInfo(isOpen);
  useBodyScrollLock(isOpen);

  const handlePrint = useCallback(() => {
    printHtml(
      buildReceiptHtml({
        saleId,
        saleData,
        changeAmount,
        company: companyInfo,
      }),
    );
  }, [saleId, saleData, changeAmount, companyInfo]);

  const { selectedAction, setSelectedAction } = useSuccessModalShortcuts({
    isOpen,
    onPrint: handlePrint,
    onNewSale: onClose,
  });

  if (!isOpen || !isClient) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sale-success-title"
    >
      <div
        className={`flex w-full max-w-md max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-3xl shadow-2xl ring-1 ${
          isDarkMode
            ? "bg-[#12121c] text-slate-100 ring-white/10"
            : "bg-white text-slate-900 ring-slate-900/5"
        }`}
      >
        <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-5 pt-8">
          <SuccessHero
            customerName={saleData?.customerName}
            isDarkMode={isDarkMode}
          />
          <ChangeHighlight
            changeAmount={changeAmount}
            isDarkMode={isDarkMode}
          />
          <SaleSummary
            saleData={saleData}
            receiptId={formatReceiptId(saleId)}
            tributos={extrairTributosRTC(saleData?.tributosRTC)}
            isDarkMode={isDarkMode}
          />
        </div>

        <SuccessActions
          selectedAction={selectedAction}
          onSelect={setSelectedAction}
          onPrint={handlePrint}
          onNewSale={onClose}
          isDarkMode={isDarkMode}
        />
      </div>
    </div>,
    document.body,
  );
}
