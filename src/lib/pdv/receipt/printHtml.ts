/** Imprime um HTML usando um iframe invisível (não abre nova aba) */
export function printHtml(html: string) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
    visibility: "hidden",
  });
  document.body.appendChild(frame);

  const doc = frame.contentDocument;
  const win = frame.contentWindow;

  if (!doc || !win) {
    frame.remove();
    console.error(
      "[PDV] Não foi possível criar o documento de impressão do cupom.",
    );
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => frame.parentNode?.removeChild(frame);

  win.addEventListener("afterprint", cleanup, { once: true });
  window.setTimeout(cleanup, 10000);
  window.setTimeout(() => {
    win.focus();
    win.print();
  }, 50);
}
