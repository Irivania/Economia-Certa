"use client";

import type { ReactNode } from "react";
import { brl, hasTributos } from "@/lib/pdv/receipt/receiptUtils";
import type { SaleReceiptData, TributosRTC } from "@/types/pdv/receipt";
import { CopyReceiptId } from "./CopyReceiptId";
import { TaxBreakdown } from "./TaxBreakdown";

interface SaleSummaryProps {
  saleData: SaleReceiptData | null;
  receiptId: string;
  tributos: TributosRTC;
  isDarkMode: boolean;
}

function Row({
  label,
  children,
  muted,
}: {
  label: string;
  children: ReactNode;
  muted: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <span className={muted}>{label}</span>
      {children}
    </div>
  );
}

/** Quadro com total, pagamento, cupom e tributos */
export function SaleSummary({
  saleData,
  receiptId,
  tributos,
  isDarkMode,
}: SaleSummaryProps) {
  const muted = isDarkMode ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`divide-y rounded-2xl text-sm ring-1 ${
        isDarkMode
          ? "divide-white/5 bg-white/[0.03] ring-white/10"
          : "divide-slate-100 bg-slate-50 ring-slate-200"
      }`}
    >
      {saleData && (
        <Row label="Total" muted={muted}>
          <span className="font-semibold tabular-nums">
            {brl(saleData.total || 0)}
          </span>
        </Row>
      )}

      {saleData?.paymentMethod && (
        <Row label="Pagamento" muted={muted}>
          <span className="text-right font-medium">
            {saleData.paymentMethod}
          </span>
        </Row>
      )}

      <Row label="Cupom" muted={muted}>
        <CopyReceiptId receiptId={receiptId} isDarkMode={isDarkMode} />
      </Row>

      {hasTributos(tributos) && (
        <TaxBreakdown tributos={tributos} isDarkMode={isDarkMode} />
      )}
    </div>
  );
}
