/** CSS do cupom térmico 80mm */
export const RECEIPT_STYLES = `
  @page { size: 80mm auto; margin: 0; }
  * { box-sizing: border-box; }
  html, body { width: 80mm; margin: 0; padding: 0; background: #fff; color: #000; }
  body { font-family: "Courier New", monospace; font-size: 11px; }
  #thermal-receipt { width: 80mm; padding: 5mm 4mm; }
  .center { text-align: center; }
  .header { border-bottom: 1px dashed #000; padding-bottom: 3mm; margin-bottom: 3mm; }
  .store-name { font-size: 16px; font-weight: 700; text-transform: uppercase; }
  .tagline { font-size: 10px; font-style: italic; margin-top: 1mm; }
  .small { font-size: 10px; }
  .sale-data { border-bottom: 1px dashed #000; padding-bottom: 2mm; margin-bottom: 2mm; }
  .data-line, .item-line, .total-line { display: flex; justify-content: space-between; gap: 3mm; }
  .data-line { margin-bottom: 1mm; }
  .auth { font-size: 9px; opacity: 0.8; }
  .items { border-bottom: 1px dashed #000; padding-bottom: 2mm; margin-bottom: 2mm; }
  .items-title { font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 1mm; margin-bottom: 2mm; font-size: 10px; }
  .item { margin-bottom: 2mm; }
  .item-line { font-weight: 700; }
  .item-details { font-size: 10px; margin-top: 0.5mm; }
  .totals { border-bottom: 1px dashed #000; padding-bottom: 3mm; margin-bottom: 3mm; }
  .discount { color: #555; }
  .grand-total { border-top: 1px solid #000; margin-top: 2mm; padding-top: 2mm; font-size: 14px; font-weight: 700; }
  .cashback-box { border: 1px solid #000; padding: 2mm; text-align: center; font-size: 10px; margin-bottom: 3mm; background: #f9f9f9; }
  .access-key { font-size: 9px; word-break: break-all; margin-top: 1mm; font-weight: bold; }
  .footer { border-top: 1px dashed #000; margin-top: 3mm; padding-top: 3mm; }
  .rtc-block { border-bottom: 1px dashed #000; padding: 2mm 0 3mm; margin-bottom: 3mm; }
  .rtc-block .items-title { margin-bottom: 2mm; }
`;
