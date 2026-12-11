"use client";

import React from "react";

interface KbdProps {
  children: React.ReactNode;
  tone?: "default" | "inverted";
  isDarkMode?: boolean;
}

/** Tecla de atalho discreta, no estilo usado por Linear, Vercel e Stripe. */
export function Kbd({ children, tone = "default", isDarkMode }: KbdProps) {
  const styles =
    tone === "inverted"
      ? "bg-white/15 text-white/90 border-white/20"
      : isDarkMode
        ? "bg-white/5 text-slate-400 border-white/10"
        : "bg-slate-100 text-slate-500 border-slate-200";

  return (
    <kbd
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-md border px-1.5 font-mono text-[10px] font-semibold leading-none ${styles}`}
    >
      {children}
    </kbd>
  );
}
