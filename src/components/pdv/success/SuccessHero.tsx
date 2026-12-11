"use client";

import { Check } from "lucide-react";

interface SuccessHeroProps {
  customerName?: string;
  isDarkMode: boolean;
}

/** Ícone animado + título "Venda concluída" */
export function SuccessHero({ customerName, isDarkMode }: SuccessHeroProps) {
  const firstName =
    customerName && customerName !== "Cliente Balcão"
      ? customerName.split(" ")[0]
      : null;

  return (
    <div className="text-center">
      <div className="relative mx-auto mb-5 grid h-16 w-16 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20 [animation-iteration-count:2]" />
        <span className="absolute inset-0 rounded-full bg-emerald-500/15" />
        <span className="relative grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
          <Check className="h-6 w-6" strokeWidth={3} />
        </span>
      </div>

      <h3
        id="sale-success-title"
        className="text-xl font-semibold tracking-tight"
      >
        Venda concluída
      </h3>
      <p
        className={`mt-1 text-sm ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}
      >
        {firstName
          ? `Obrigada, ${firstName}! Pagamento registrado.`
          : "Pagamento registrado com sucesso."}
      </p>
    </div>
  );
}
