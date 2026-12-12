/** @vitest-environment jsdom */

import { createRef } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaymentMethodsGrid } from "./PaymentMethodsGrid";

describe("PaymentMethodsGrid", () => {
  it("focuses convenio search and filters customers by CPF or CNPJ", async () => {
    const onSelectCustomer = vi.fn();
    const amountInputRef = createRef<HTMLInputElement>();
    const agreementCustomerSearchRef = createRef<HTMLInputElement>();

    render(
      <PaymentMethodsGrid
        selectedMethodIndex={4}
        onSelectMethod={vi.fn()}
        activeMethod="CONVENIO"
        displayAmount="10,00"
        onAmountChange={vi.fn()}
        onAddSplit={vi.fn()}
        onQuickCash={vi.fn()}
        remainingAmount={10}
        amountInputRef={amountInputRef}
        agreementCustomerSearchRef={agreementCustomerSearchRef}
        agreementCustomers={[
          {
            id: "company-1",
            name: "Empresa Parceira",
            document: "12.345.678/0001-90",
            type: "COMPANY_PARTNER",
          },
          {
            id: "employee-1",
            name: "Funcionário",
            document: "123.456.789-00",
            type: "EMPLOYEE",
          },
        ]}
        selectedCustomerId=""
        onSelectCustomer={onSelectCustomer}
      />,
    );

    const search = screen.getByRole("combobox", {
      name: "Buscar cliente por nome, CPF ou CNPJ",
    });
    const results = screen.getByRole("listbox", {
      name: "Resultados de clientes do convênio",
    });

    await waitFor(() => {
      expect(document.activeElement).toBe(search);
    });

    fireEvent.change(search, { target: { value: "12345678900" } });
    expect(results.textContent).toContain("Funcionário");
    expect(results.textContent).not.toContain("Empresa Parceira");

    fireEvent.keyDown(search, { key: "Enter" });
    expect(onSelectCustomer).toHaveBeenCalledWith("employee-1");

    fireEvent.change(search, {
      target: { value: "12345678000190" },
    });
    expect(results.textContent).toContain("Empresa Parceira");
    expect(results.textContent).not.toContain("Funcionário");
  });
});
