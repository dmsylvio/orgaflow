import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small mono label that names a section. */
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
    <p className={cn("kicker", dark && "!text-background/60", className)}>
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
          "text-balance text-[2.25rem] leading-[1.08] sm:text-[2.75rem]",
          eyebrow && "mt-3",
          dark ? "text-background" : "text-foreground",
        )}
      >
        {title}
      </Tag>
      {children ? (
        <p
          className={cn(
            "mt-4 text-pretty text-[1.0625rem] leading-relaxed",
            dark ? "text-background/70" : "text-muted-foreground",
          )}
        >
          {children}
        </p>
      ) : null}
    </div>
  );
}
