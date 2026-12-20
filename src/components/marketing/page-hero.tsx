import type { ReactNode } from "react";
import { Eyebrow } from "./section-heading";

/** Title block at the top of every inner marketing page. */
export function PageHero({
  title,
  eyebrow,
  children,
  note,
}: {
  title: ReactNode;
  eyebrow?: string;
  children?: ReactNode;
  note?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent/70 to-background">
      <div className="mx-auto max-w-4xl px-6 pb-14 pt-16 text-center sm:pb-20 sm:pt-24">
        {eyebrow ? (
          <Eyebrow className="bg-card shadow-card">{eyebrow}</Eyebrow>
        ) : null}
        <h1 className="mx-auto mt-5 max-w-3xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]">
          {title}
        </h1>
        {children ? (
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            {children}
          </p>
        ) : null}
        {note ? (
          <p className="mt-4 text-sm text-muted-foreground">{note}</p>
        ) : null}
      </div>
    </section>
  );
}
