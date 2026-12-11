import type { CompanyReceiptInfo, TributosRTC } from "@/types/pdv/receipt";

type RecordValue = Record<string, unknown>;

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c] || c);

const isRecord = (value: unknown): value is RecordValue =>
  typeof value === "object" && value !== null;

const toMoney = (value: unknown): number => {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : 0;
  return Number.isFinite(numeric) ? numeric : 0;
};

export const extrairTributosRTC = (resultado: unknown): TributosRTC => {
  if (!isRecord(resultado)) return { cbs: 0, ibs: 0, impostoSeletivo: 0 };

  const total = isRecord(resultado.total) ? resultado.total : null;
  const tribCalc = total && isRecord(total.tribCalc) ? total.tribCalc : null;
  const isTotal = tribCalc && isRecord(tribCalc.ISTot) ? tribCalc.ISTot : null;
  const ibsCbsTotal =
    tribCalc && isRecord(tribCalc.IBSCBSTot) ? tribCalc.IBSCBSTot : null;
  const gCbs =
    ibsCbsTotal && isRecord(ibsCbsTotal.gCBS) ? ibsCbsTotal.gCBS : null;
  const gIbs =
    ibsCbsTotal && isRecord(ibsCbsTotal.gIBS) ? ibsCbsTotal.gIBS : null;

  return {
    cbs: toMoney(gCbs?.vCBS),
    ibs: toMoney(gIbs?.vIBS),
    impostoSeletivo: toMoney(isTotal?.vIS),
  };
};

export const hasTributos = (t: TributosRTC) =>
  t.cbs > 0 || t.ibs > 0 || t.impostoSeletivo > 0;

export const formatCnpj = (value: string) => {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 14) return value;
  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );
};

export const formatReceiptAddress = (company: CompanyReceiptInfo) => {
  const street = [company.address, company.number].filter(Boolean).join(", ");
  const district = company.neighborhood;
  const location = [company.city, company.state].filter(Boolean).join(" - ");
  return [street, district, location].filter(Boolean).join(" - ");
};

export const formatReceiptId = (saleId: string) =>
  saleId ? saleId.slice(0, 8).toUpperCase() : "---";

export const brl = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
