import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Flat tags: tinted ground, a square marker, no ring. */
const TONES = {
  slate: "bg-stone-100 text-stone-700 [--dot:theme(colors.stone.400)]",
  blue: "bg-blue-50 text-blue-800 [--dot:theme(colors.blue.600)]",
  violet: "bg-cyan-50 text-cyan-800 [--dot:theme(colors.cyan.600)]",
  emerald: "bg-emerald-50 text-emerald-800 [--dot:theme(colors.emerald.600)]",
  amber: "bg-amber-50 text-amber-800 [--dot:theme(colors.amber.500)]",
  rose: "bg-red-50 text-red-800 [--dot:theme(colors.red.600)]",
  zinc: "bg-stone-100 text-stone-500 [--dot:theme(colors.stone.400)]",
} as const;

export type StatusTone = keyof typeof TONES;

/** Compact status tag, used for document and task statuses. */
export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-1.5 py-0.5 text-xs font-medium",
        TONES[tone],
        className,
      )}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-[1px] bg-[var(--dot)]" />
      {children}
    </span>
  );
}
