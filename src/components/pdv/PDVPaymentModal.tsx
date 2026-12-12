"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useIsClient } from "@/hooks/useIsClient";
import { PaymentHeader, PaymentSummary } from "./payment/PaymentHeader";
import { PaymentMethodsGrid } from "./payment/PaymentMethodsGrid";
import { PaymentSplitsList, PaymentFooter } from "./payment/PaymentSplitsList";
import { PaymentNotification } from "./payment/PaymentNotification";
import type { PDVPaymentModalProps } from "@/types/pdv";

export function PDVPaymentModal({
  isOpen,
  onClose,
  totalCart,
  customerDocument,
  setCustomerDocument,
  isDarkMode,
  controller,
}: PDVPaymentModalProps) {
  const {
    modalContainerRef,
    amountInputRef,
    agreementCustomerSearchRef,
    remainingAmount,
    changeAmount,
    notification,
    setNotification,
    selectedMethodIndex,
    handleSelectMethod,
    activeMethod,
    displayAmount,
    handleAmountChange,
    handleAddSplit,
    handleQuickCash,
    splits,
    handleRemoveSplit,
    handleFinish,
    totalPaid,
  } = controller;

  const partners = controller.partners ?? [];
  const selectedCustomerId = controller.selectedPartnerId ?? "";

  const handleSelectCustomer = (customerId: string) => {
    if (typeof controller.handleSelectPartnerCustomer === "function") {
      controller.handleSelectPartnerCustomer(customerId);
      return;
    }
    controller.setSelectedPartnerId?.(customerId);
  };

  const mounted = useIsClient();

  useEffect(() => {
    if (!isOpen) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    const prevPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
      body.style.paddingRight = prevPadding;
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;
  const dark = isDarkMode;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden overscroll-none bg-slate-950/70 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div
        ref={modalContainerRef}
        tabIndex={-1}
        className={`relative flex w-full max-w-4xl max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-3xl shadow-2xl outline-none ring-1 sm:max-h-[min(calc(100dvh-3rem),760px)] ${
          dark
            ? "bg-[#12121c] text-slate-100 ring-white/10"
            : "bg-white text-slate-900 ring-slate-900/5"
        }`}
      >
        <PaymentHeader onClose={onClose} isDarkMode={dark} />

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:overflow-hidden">
          {/* COLUNA ESQUERDA — resumo, CPF/CNPJ na nota e pagamentos adicionados */}
          <aside
            className={`flex min-h-0 flex-col gap-5 p-5 lg:overflow-y-auto lg:border-r ${
              dark
                ? "bg-white/[0.02] lg:border-white/5"
                : "bg-slate-50/70 lg:border-slate-100"
            }`}
          >
            <PaymentSummary
              totalCart={totalCart}
              remainingAmount={remainingAmount}
              changeAmount={changeAmount}
              isDarkMode={dark}
            />

            <div>
              <label
                htmlFor="pdv-payment-customer-document"
                className={`mb-1.5 block text-xs font-medium ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                CPF/CNPJ na nota <span className="opacity-60">(opcional)</span>
              </label>
              <input
                id="pdv-payment-customer-document"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="000.000.000-00"
                value={customerDocument}
                onChange={(e) => setCustomerDocument(e.target.value)}
                className={`h-10 w-full rounded-xl px-3 text-sm outline-none ring-1 transition focus:ring-2 focus:ring-indigo-500 ${
                  dark
                    ? "bg-white/5 text-white ring-white/10 placeholder:text-slate-600"
                    : "bg-white text-slate-900 ring-slate-200 placeholder:text-slate-400"
                }`}
              />
            </div>

            <PaymentSplitsList
              splits={splits}
              onRemoveSplit={handleRemoveSplit}
              isDarkMode={dark}
            />
          </aside>

          {/* COLUNA DIREITA — forma de pagamento, cliente do convênio e valor */}
          <section className="flex min-h-0 flex-col gap-4 p-5 lg:overflow-y-auto">
            <PaymentNotification
              notification={notification}
              onDismiss={() => setNotification(null)}
              isDarkMode={dark}
            />
            <PaymentMethodsGrid
              selectedMethodIndex={selectedMethodIndex}
              onSelectMethod={handleSelectMethod}
              activeMethod={activeMethod}
              displayAmount={displayAmount}
              onAmountChange={handleAmountChange}
              onAddSplit={handleAddSplit}
              onQuickCash={handleQuickCash}
              remainingAmount={remainingAmount}
              amountInputRef={amountInputRef}
              isDarkMode={dark}
              agreementCustomers={partners ?? []}
              selectedCustomerId={selectedCustomerId}
              onSelectCustomer={handleSelectCustomer}
              agreementCustomerSearchRef={agreementCustomerSearchRef}
            />
          </section>
        </div>

        <PaymentFooter
          onClose={onClose}
          onFinish={handleFinish}
          totalPaid={totalPaid}
          totalCart={totalCart}
          remainingAmount={remainingAmount}
          changeAmount={changeAmount}
          isDarkMode={dark}
        />
      </div>
    </div>,
    document.body,
  );
}
