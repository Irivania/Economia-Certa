export interface PartnerItem {
  id: string;
  type: "EMPLOYEE" | "COMPANY_PARTNER";
  name: string;
  document: string | null;
  phone: string | null;
  creditLimit: string;
  currentBalance: string;
  discountPercentage: string;
  companyPartnerId: string | null;
  active: boolean;
}

export interface UpdatePartnerPayload {
  name: string;
  document: string;
  phone: string;
  creditLimit: number;
  discountPercentage: string;
  companyPartnerId?: string | null;
}

export function parseMoney(raw: string | number | null | undefined): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  const parsed = Number(
    String(raw ?? "0")
      .replace(",", ".")
      .trim(),
  );
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatBrl(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatCpfInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}
