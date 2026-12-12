/** @vitest-environment jsdom */

import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/lib/apiClient";
import { usePDVState } from "./usePDVState";
import type { PartnerItem } from "@/types/pdv";

vi.mock("@/lib/apiClient", () => ({
  apiFetch: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("usePDVState", () => {
  beforeEach(() => {
    sessionStorage.setItem(
      "melo_company_session",
      JSON.stringify({ companyId: "company-1" }),
    );
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ isOpen: false }), { status: 200 }),
        ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  it("loads partners independently when product loading fails", async () => {
    const partners: PartnerItem[] = [
      {
        id: "company-partner-1",
        type: "COMPANY_PARTNER",
        name: "Empresa Parceira",
        document: null,
        creditLimit: "500.00",
        currentBalance: "0.00",
        discountPercentage: "0.00",
        companyPartnerId: null,
        active: true,
      },
      {
        id: "employee-1",
        type: "EMPLOYEE",
        name: "Funcionário",
        document: null,
        creditLimit: "500.00",
        currentBalance: "0.00",
        discountPercentage: "0.00",
        companyPartnerId: "company-partner-1",
        active: true,
      },
    ];

    vi.mocked(apiFetch).mockImplementation((url) => {
      if (url.startsWith("/api/products")) {
        return Promise.reject(new Error("Falha ao buscar produtos."));
      }
      return Promise.resolve(
        new Response(JSON.stringify(partners), { status: 200 }),
      );
    });

    const { result } = renderHook(() => usePDVState());

    await waitFor(() => {
      expect(result.current.partners).toEqual(partners);
    });
    expect(apiFetch).toHaveBeenCalledWith("/api/partners?companyId=company-1");
  });
});
