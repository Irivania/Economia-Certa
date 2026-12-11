import type { CompanyReceiptInfo, SaleReceiptData } from "@/types/pdv/receipt";
import { RECEIPT_STYLES } from "./receiptStyles";
import {
  escapeHtml,
  extrairTributosRTC,
  formatCnpj,
  formatReceiptAddress,
  formatReceiptId,
} from "./receiptUtils";

const CASHBACK_DEFAULT_RATE = 0.05;
const MOCK_ACCESS_KEY = "35261000012345678900650010000001231000123456";

interface BuildReceiptParams {
  saleId: string;
  saleData: SaleReceiptData | null;
  changeAmount: number;
  company: CompanyReceiptInfo;
}

const money = (v: number) => `R$ ${v.toFixed(2)}`;

function buildHeader(company: CompanyReceiptInfo) {
  const storeName = escapeHtml(
    company.tradeName || company.name || "Empresa não cadastrada",
  );
  const cnpj = escapeHtml(
    company.document ? formatCnpj(company.document) : "CNPJ não informado",
  );
  const ie = escapeHtml(company.stateRegistration || "Não informada");
  const address = escapeHtml(
    formatReceiptAddress(company) || "Endereço não informado",
  );
  const phone = company.phone
    ? `<div class="small">Telefone: ${escapeHtml(company.phone)}</div>`
    : "";

  return `
    <header class="header center">
      <div class="store-name">${storeName} 🌸</div>
      <div class="tagline">Beleza que te faz bem! 💖</div>
      <div class="small">CNPJ: ${cnpj}</div>
      <div class="small">IE: ${ie}</div>
      <div class="small">${address}</div>
      ${phone}
    </header>`;
}

function buildSaleData(receiptId: string, sale: SaleReceiptData | null) {
  const operator = escapeHtml(sale?.operatorName || "Operador de Caixa");
  const customer = escapeHtml(sale?.customerName || "Cliente Balcão");
  const docLine = sale?.customerDocument
    ? `<div class="data-line"><span>CPF/CNPJ:</span><span>${escapeHtml(sale.customerDocument)}</span></div>`
    : "";

  return `
    <section class="sale-data">
      <div class="data-line"><span>EXTRATO Nº:</span><strong>${receiptId}</strong></div>
      <div class="data-line"><span>Data/Hora:</span><span>${escapeHtml(new Date().toLocaleString("pt-BR"))}</span></div>
      <div class="data-line"><span>Operador:</span><span>${operator}</span></div>
      <div class="data-line"><span>Cliente:</span><span>${customer}</span></div>
      ${docLine}
    </section>`;
}

function buildItems(sale: SaleReceiptData | null) {
  const items = (sale?.items || [])
    .map(
      (item) => `
      <div class="item">
        <div class="item-line">
          <span>${escapeHtml(item.description)}</span>
          <span>${money(item.subtotal)}</span>
        </div>
        <div class="item-details">${item.quantity} un x ${money(item.unitPrice)}</div>
      </div>`,
    )
    .join("");

  return `
    <section class="items">
      <div class="items-title">ITENS DA VENDA / SUB_TOTAL</div>
      ${items || "<div>Nenhum item informado</div>"}
    </section>`;
}

function buildTotals(sale: SaleReceiptData | null, changeAmount: number) {
  const paymentMethod = escapeHtml(sale?.paymentMethod || "Não informado");
  const discount = sale?.discountTotal || 0;

  const authLine = sale?.paymentDetails
    ? `<div class="data-line auth"><span>Auth / Detalhes:</span><span>${escapeHtml(sale.paymentDetails)}</span></div>`
    : "";
  const discountLine =
    discount > 0
      ? `<div class="total-line discount"><span>Descontos Aplicados:</span><span>- ${money(discount)}</span></div>`
      : "";
  const changeLine =
    changeAmount > 0
      ? `<div class="total-line"><span>Troco Devolvido:</span><strong>${money(changeAmount)}</strong></div>`
      : "";

  return `
    <section class="totals">
      <div class="data-line"><span>Pagamento:</span><strong>${paymentMethod}</strong></div>
      ${authLine}
      ${discountLine}
      ${changeLine}
      <div class="total-line grand-total"><span>TOTAL A PAGAR:</span><span>${money(sale?.total || 0)}</span></div>
    </section>`;
}

function buildCashback(sale: SaleReceiptData | null) {
  const cashback =
    sale?.cashbackEarned || (sale?.total || 0) * CASHBACK_DEFAULT_RATE;
  return `
    <div class="cashback-box">
      <strong>✨ CASHBACK MELO FIDELIDADE ✨</strong><br/>
      Acumulou <strong>${money(cashback)}</strong> para resgatar em kits Skala, Neutrox ou Kolene na próxima compra!
    </div>`;
}

function buildTributos(sale: SaleReceiptData | null) {
  const t = extrairTributosRTC(sale?.tributosRTC);
  const seletivo =
    t.impostoSeletivo > 0
      ? `<div class="total-line"><span>Imposto Seletivo:</span><strong>${money(t.impostoSeletivo)}</strong></div>`
      : "";

  return `
    <section class="rtc-block">
      <div class="items-title">TRIBUTOS DA REFORMA TRIBUTARIA</div>
      <div class="total-line"><span>CBS (Federal):</span><strong>${money(t.cbs)}</strong></div>
      <div class="total-line"><span>IBS (Estadual/Municipal):</span><strong>${money(t.ibs)}</strong></div>
      ${seletivo}
    </section>`;
}

function buildFooter() {
  return `
    <footer class="footer center small">
      <div>Consulta via Chave de Acesso NFC-e:</div>
      <div class="access-key">${MOCK_ACCESS_KEY}</div>
      <div style="margin-top: 2mm;">Documento auxiliar de venda • Sem valor fiscal</div>
      <div>Obrigada pela preferência e volte sempre! 💖</div>
    </footer>`;
}

/** Monta o HTML completo do cupom térmico */
export function buildReceiptHtml({
  saleId,
  saleData,
  changeAmount,
  company,
}: BuildReceiptParams) {
  const receiptId = escapeHtml(formatReceiptId(saleId));

  return `<!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8">
        <title>Cupom ${receiptId}</title>
        <style>${RECEIPT_STYLES}</style>
      </head>
      <body>
        <main id="thermal-receipt">
          ${buildHeader(company)}
          ${buildSaleData(receiptId, saleData)}
          ${buildItems(saleData)}
          ${buildTotals(saleData, changeAmount)}
          ${buildCashback(saleData)}
          ${buildTributos(saleData)}
          ${buildFooter()}
        </main>
      </body>
    </html>`;
}
