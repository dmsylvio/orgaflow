import { ArrowRight } from "lucide-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The main call to action: a solid indigo button. */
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
        "group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[0.9375rem] font-medium text-primary-foreground shadow-primary transition-all hover:-translate-y-px hover:bg-primary/90",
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
        "inline-flex h-12 items-center justify-center rounded-xl border border-border bg-card px-6 text-[0.9375rem] font-medium text-foreground shadow-card transition-all hover:-translate-y-px hover:border-foreground/20",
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
    <section className="px-4 py-20 sm:px-6 sm:py-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center shadow-primary sm:px-12 sm:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgb(255_255_255/0.18),transparent)]"
        />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-[2.75rem] sm:leading-tight">
            {title}
          </h2>
          <p className="mt-4 text-lg text-white/80">{body}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <NextLink
              href="/register"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[0.9375rem] font-semibold text-primary shadow-card transition-all hover:-translate-y-px"
            >
              Start free
              <ArrowRight
                aria-hidden
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              />
            </NextLink>
            <NextLink
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 px-6 text-[0.9375rem] font-medium text-white transition-colors hover:bg-white/10"
            >
              Talk to the founder
            </NextLink>
          </div>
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
      className="group inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-primary transition-colors hover:text-primary/80"
    >
      {children}
      <ArrowRight
        aria-hidden
        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
      />
    </NextLink>
  );
}
