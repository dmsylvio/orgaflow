import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Soft rounded pills: tinted ground, hairline ring, round dot. */
const TONES = {
  slate:
    "bg-slate-50 text-slate-700 ring-slate-200 [--dot:theme(colors.slate.400)]",
  blue: "bg-blue-50 text-blue-700 ring-blue-200 [--dot:theme(colors.blue.500)]",
  violet:
    "bg-violet-50 text-violet-700 ring-violet-200 [--dot:theme(colors.violet.500)]",
  emerald:
    "bg-emerald-50 text-emerald-700 ring-emerald-200 [--dot:theme(colors.emerald.500)]",
  amber:
    "bg-amber-50 text-amber-700 ring-amber-200 [--dot:theme(colors.amber.500)]",
  rose: "bg-rose-50 text-rose-700 ring-rose-200 [--dot:theme(colors.rose.500)]",
  zinc: "bg-zinc-50 text-zinc-500 ring-zinc-200 [--dot:theme(colors.zinc.400)]",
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
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--dot)]" />
      {children}
    </span>
  );
}
