"use client";

import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { ToastContainer } from "@/components/ToastContainer";
import { CommandMenu } from "@/components/CommandMenu";
import { ConvenioForm } from "@/components/convenios/ConvenioForm";
import { ConvenioList } from "@/components/convenios/ConvenioList";
import { useConveniosPage } from "@/hooks/useConveniosPage";

export default function ConveniosPage() {
  const {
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
  } = useConveniosPage();

  if (!mounted) {
    return (
      <div
        className="min-h-screen bg-slate-50 dark:bg-slate-950"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}
    >
      <AppHeader
        title="Economia Certa"
        subtitle="Controle de faturamento corporativo, empresas e funcionários vinculados."
        onOpenCmd={() => setIsCmdOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-6 mt-6 pb-20 relative z-25 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Link
            href="/"
            className="font-bold text-xs bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 inline-flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            &larr; Voltar ao Início
          </Link>

          <Link
            href="/financeiro/convenios/fechamento"
            className="font-bold text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-indigo-600/25 transition inline-flex items-center gap-2 cursor-pointer"
          >
            📑 Fechamento Mensal de Faturas &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ConvenioForm
            mode={mode}
            setMode={handleModeChange}
            selectedCompanyId={selectedCompanyId}
            setSelectedCompanyId={handleSelectCompanyPartner}
            companyPartners={companyPartners}
            document={document}
            setDocument={setDocument}
            handleFetchCnpj={handleFetchCnpj}
            fetchingCnpj={fetchingCnpj}
            name={name}
            setName={setName}
            phone={phone}
            setPhone={setPhone}
            creditLimit={creditLimit}
            setCreditLimit={setCreditLimit}
            discountPercentage={discountPercentage}
            setDiscountPercentage={setDiscountPercentage}
            onSubmit={handleCreatePartner}
            isDarkMode={isDarkMode}
          />

          <ConvenioList
            partners={partners}
            loading={loading}
            isDarkMode={isDarkMode}
            onUpdatePartner={handleUpdatePartner}
            onToggleActivePartner={handleToggleActivePartner}
            onDeletePartner={handleDeletePartner}
          />
        </div>
      </main>

      <ToastContainer toasts={toasts} isDarkMode={isDarkMode} />
      <CommandMenu
        isOpen={isCmdOpen}
        onClose={() => setIsCmdOpen(false)}
        isDarkMode={isDarkMode}
        latestQuotationId=""
      />
    </div>
  );
}
