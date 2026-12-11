export interface CompanyReceiptInfo {
  name?: string;
  tradeName?: string;
  document?: string;
  stateRegistration?: string;
  cep?: string;
  address?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  phone?: string;
}

export interface SaleReceiptItem {
  description: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface SaleReceiptData {
  operatorName?: string;
  customerName: string;
  customerDocument?: string | null;
  paymentMethod: string;
  /** Autorização ou 4 últimos dígitos do cartão/PIX */
  paymentDetails?: string;
  total: number;
  /** Desconto total aplicado na venda */
  discountTotal?: number;
  /** Cashback gerado para a cliente */
  cashbackEarned?: number;
  items: SaleReceiptItem[];
  tributosRTC?: unknown;
}

export interface TributosRTC {
  cbs: number;
  ibs: number;
  impostoSeletivo: number;
}

export type SuccessAction = "print" | "newSale";
