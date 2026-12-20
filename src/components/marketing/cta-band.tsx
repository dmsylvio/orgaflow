import { ArrowRight } from "lucide-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The main call to action: a solid green button. */
export function PrimaryCta({
  href = "/register",
  children = "Start free",
  className,
}: {
  href?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <NextLink
      href={href}
      className={cn(
        "group inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-[0.9375rem] font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        className,
      )}
    >
      {children}
      <ArrowRight
        aria-hidden
        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
      />
    </NextLink>
  );
}

/** Quieter partner to PrimaryCta. */
export function SecondaryCta({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <NextLink
      href={href}
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-md border border-input bg-card px-5 text-[0.9375rem] font-medium text-foreground transition-colors hover:border-foreground/30",
        className,
      )}
    >
      {children}
    </NextLink>
  );
}

export function CtaBand({
  title = "Send your first estimate today.",
  body = "The Starter plan is free forever. No credit card needed.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-20 sm:py-24 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h2 className="max-w-2xl text-balance text-[2.5rem] leading-[1.05] sm:text-[3.25rem]">
            {title}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">{body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PrimaryCta />
          <SecondaryCta href="/contact">Talk to the founder</SecondaryCta>
        </div>
      </div>
    </section>
  );
}

/** Inline link with an arrow, for "see more" moments inside a section. */
export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <NextLink
      href={href}
      className="group inline-flex items-center gap-1.5 text-[0.9375rem] text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
    >
      {children}
      <ArrowRight
        aria-hidden
        className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-x-0.5"
      />
    </NextLink>
  );
}
