import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small pill that names a section. */
export function Eyebrow({
  children,
  dark = false,
  className,
}: {
  children: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        dark ? "bg-white/10 text-white" : "bg-accent text-primary",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  dark = false,
  align = "left",
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  children?: ReactNode;
  dark?: boolean;
  align?: "left" | "center";
  as?: "h1" | "h2";
}) {
  const centered = align === "center";
  return (
    <div className={cn("max-w-2xl", centered && "mx-auto text-center")}>
      {eyebrow ? <Eyebrow dark={dark}>{eyebrow}</Eyebrow> : null}
      <Tag
        className={cn(
          "text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl",
          eyebrow && "mt-4",
          dark ? "text-white" : "text-foreground",
        )}
      >
        {title}
      </Tag>
      {children ? (
        <p
          className={cn(
            "mt-4 text-pretty text-base leading-relaxed sm:text-lg",
            dark ? "text-white/70" : "text-muted-foreground",
          )}
        >
          {children}
        </p>
      ) : null}
    </div>
  );
}
