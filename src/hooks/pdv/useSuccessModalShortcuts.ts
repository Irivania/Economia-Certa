import { useEffect, useState } from "react";
import type { SuccessAction } from "@/types/pdv/receipt";

interface Params {
  isOpen: boolean;
  onPrint: () => void;
  onNewSale: () => void;
}

/** Atalhos: ← → alternam a ação, Enter confirma, P imprime direto */
export function useSuccessModalShortcuts({
  isOpen,
  onPrint,
  onNewSale,
}: Params) {
  const [selectedAction, setSelectedAction] =
    useState<SuccessAction>("newSale");

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setSelectedAction((current) =>
          current === "print" ? "newSale" : "print",
        );
        return;
      }

      if (event.key.toLowerCase() === "p" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        onPrint();
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        if (selectedAction === "print") onPrint();
        else onNewSale();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onPrint, onNewSale, selectedAction]);

  return { selectedAction, setSelectedAction };
}
