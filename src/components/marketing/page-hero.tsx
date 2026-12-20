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
    <section className="border-b border-border">
      <div className="mx-auto max-w-6xl px-6 pb-12 pt-14 sm:pb-16 sm:pt-20">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1 className="mt-4 max-w-4xl text-balance text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[1.02] text-foreground">
          {title}
        </h1>
        {children ? (
          <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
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
