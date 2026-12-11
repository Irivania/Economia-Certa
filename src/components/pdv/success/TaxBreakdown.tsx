"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { brl } from "@/lib/pdv/receipt/receiptUtils";
import type { TributosRTC } from "@/types/pdv/receipt";

interface TaxBreakdownProps {
  tributos: TributosRTC;
  isDarkMode: boolean;
}

/** Tributos da Reforma Tributária, recolhível */
export function TaxBreakdown({ tributos, isDarkMode }: TaxBreakdownProps) {
  const [open, setOpen] = useState(false);
  const muted = isDarkMode ? "text-slate-400" : "text-slate-500";

  const rows = [
    { label: "CBS (Federal)", value: tributos.cbs },
    { label: "IBS (Estadual/Municipal)", value: tributos.ibs },
    ...(tributos.impostoSeletivo > 0
      ? [{ label: "Imposto Seletivo", value: tributos.impostoSeletivo }]
      : []),
  ];

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
      >
        <span className={muted}>Tributos (Reforma Tributária)</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${muted} ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="space-y-1.5 px-4 pb-3 text-xs">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between">
              <span className={muted}>{row.label}</span>
              <span className="font-medium tabular-nums">{brl(row.value)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
