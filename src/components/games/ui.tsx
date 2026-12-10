"use client";

// Small Modernist building blocks shared by the Games screens.
import type { ReactNode } from "react";
import { useT } from "@/lib/i18n";

export function MonoLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`font-mono-rf text-[10px] tracking-[.14em] text-neutral-700 ${className}`}>{children}</div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="min-h-[52px] w-full border-t-2 border-ink bg-accent py-4 pl-[18px] text-left font-sans text-[13px] font-extrabold tracking-[.12em] text-white disabled:bg-neutral-400"
    >
      {children}
    </button>
  );
}

export function Meter({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`relative h-3 bg-neutral-300 ${className}`}>
      <div className="absolute bottom-0 left-0 top-0 bg-accent" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

export function BackButton({ onClick, children }: { onClick: () => void; children?: ReactNode }) {
  const t = useT().games;
  return (
    <button
      onClick={onClick}
      className="min-h-[44px] border-b-2 border-divider px-[18px] py-3 text-left font-mono-rf text-[10px] font-bold tracking-[.14em] text-neutral-700"
    >
      {children ?? t.back}
    </button>
  );
}
